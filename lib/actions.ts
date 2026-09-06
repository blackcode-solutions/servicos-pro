"use server";

import { supabase, isSupabaseConfigured } from "./supabase/admin";
import { revalidatePath } from "next/cache";

export type ActionResult = { success?: boolean; error?: string };

function fail(message: string): ActionResult {
  return { error: message };
}

function str(fd: FormData, key: string) {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
}

// ─────────────────────────────────────────────────────────────────────────
// USUÁRIOS / PRESTADORES / CLIENTES (tabela profiles [+ providers])
// ─────────────────────────────────────────────────────────────────────────

export async function createUserAction(formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");

  const role = str(formData, "role") || "cliente"; // cliente | prestador | admin
  const full_name = str(formData, "full_name");
  const email = str(formData, "email");
  const phone = str(formData, "phone");
  const city = str(formData, "city");
  const state = str(formData, "state");
  const status = str(formData, "status") || "ativo";
  const password = str(formData, "password");

  if (!full_name) return fail("Informe o nome completo.");
  if (!email) return fail("Informe o e-mail.");

  try {
    // 1) cria o usuário de autenticação (necessário porque profiles.id referencia auth.users.id)
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: password || crypto.randomUUID(),
      email_confirm: true,
    });
    if (authError) throw authError;

    const userId = authUser.user?.id;
    if (!userId) throw new Error("Não foi possível criar o usuário de autenticação.");

    // 2) cria (ou atualiza, se um trigger do banco já tiver criado) o perfil
    //    Usamos upsert porque o schema tem um trigger em auth.users que insere
    //    automaticamente uma linha em profiles ao criar o usuário de autenticação;
    //    um insert simples aqui causaria "duplicate key value violates profiles_pkey".
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: userId,
        full_name,
        email,
        phone: phone || null,
        city: city || null,
        state: state || null,
        status,
        role,
      },
      { onConflict: "id" }
    );
    if (profileError) {
      // desfaz o usuário de auth se o perfil falhar, pra não deixar órfão
      await supabase.auth.admin.deleteUser(userId).catch(() => {});
      throw profileError;
    }

    // 3) se for prestador, cria também o registro em providers
    if (role === "prestador") {
      const category_id = str(formData, "category_id") || null;
      const headline = str(formData, "headline") || null;
      const { error: providerError } = await supabase.from("providers").insert({
        id: userId,
        category_id,
        headline,
        verification_status: "pendente",
        is_available: true,
      });
      if (providerError) throw providerError;
    }

    revalidatePath("/usuarios");
    revalidatePath("/prestadores");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e: any) {
    console.error("createUserAction:", e);
    return fail(e.message || "Erro ao criar cadastro.");
  }
}

export async function updateUserAction(id: string, formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  if (!id) return fail("ID inválido.");

  try {
    const full_name = str(formData, "full_name");
    const phone = str(formData, "phone");
    const city = str(formData, "city");
    const state = str(formData, "state");
    const status = str(formData, "status") || "ativo";

    if (!full_name) return fail("Informe o nome completo.");

    const { error } = await supabase
      .from("profiles")
      .update({ full_name, phone: phone || null, city: city || null, state: state || null, status })
      .eq("id", id);
    if (error) throw error;

    const role = str(formData, "role");
    if (role === "prestador") {
      const category_id = str(formData, "category_id");
      const headline = str(formData, "headline");
      const patch: Record<string, any> = {};
      if (category_id) patch.category_id = category_id;
      if (headline) patch.headline = headline;
      if (Object.keys(patch).length) {
        const { error: provErr } = await supabase.from("providers").update(patch).eq("id", id);
        if (provErr) throw provErr;
      }
    }

    revalidatePath("/usuarios");
    revalidatePath("/prestadores");
    revalidatePath(`/prestadores/${id}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e: any) {
    console.error("updateUserAction:", e);
    return fail(e.message || "Erro ao salvar as alterações.");
  }
}

export async function deleteUserAction(id: string): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  if (!id) return fail("ID inválido.");

  try {
    // remove o vínculo de prestador primeiro (se existir), depois o perfil
    await supabase.from("providers").delete().eq("id", id);

    const { error } = await supabase.from("profiles").delete().eq("id", id);
    if (error) throw error;

    // por fim remove o usuário de autenticação (best-effort)
    await supabase.auth.admin.deleteUser(id).catch((e) => {
      console.warn("Não foi possível remover o usuário de autenticação:", e);
    });

    revalidatePath("/usuarios");
    revalidatePath("/prestadores");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e: any) {
    console.error("deleteUserAction:", e);
    return fail(
      e.message ||
        "Erro ao excluir. Verifique se existem solicitações, avaliações ou pagamentos vinculados a este cadastro."
    );
  }
}

// ─────────────────────────────────────────────────────────────────────────
// PLANOS E COMISSÕES (tabela plans)
// ─────────────────────────────────────────────────────────────────────────

function planPayloadFromForm(formData: FormData) {
  const name = str(formData, "name");
  const billing = str(formData, "billing") || "mensal";
  const price = Number(formData.get("price") || 0);
  const commission_pct = Number(formData.get("commission_pct") || 0);
  const maxRaw = str(formData, "max_requests");
  const max_requests = maxRaw ? Number(maxRaw) : null;
  const priority_level = Number(formData.get("priority_level") || 0);
  const is_active = formData.get("is_active") === "on";
  return { name, billing, price, commission_pct, max_requests, priority_level, is_active };
}

export async function createPlanAction(formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  try {
    const payload = planPayloadFromForm(formData);
    if (!payload.name) return fail("Informe o nome do plano.");
    if (payload.commission_pct < 0 || payload.commission_pct > 100) return fail("Comissão deve estar entre 0 e 100%.");

    const { error } = await supabase.from("plans").insert(payload);
    if (error) throw error;

    revalidatePath("/planos");
    return { success: true };
  } catch (e: any) {
    console.error("createPlanAction:", e);
    return fail(e.message || "Erro ao criar plano.");
  }
}

export async function updatePlanAction(id: string, formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  if (!id) return fail("ID inválido.");
  try {
    const payload = planPayloadFromForm(formData);
    if (!payload.name) return fail("Informe o nome do plano.");
    if (payload.commission_pct < 0 || payload.commission_pct > 100) return fail("Comissão deve estar entre 0 e 100%.");

    const { error } = await supabase.from("plans").update(payload).eq("id", id);
    if (error) throw error;

    revalidatePath("/planos");
    return { success: true };
  } catch (e: any) {
    console.error("updatePlanAction:", e);
    return fail(e.message || "Erro ao salvar plano.");
  }
}

export async function deletePlanAction(id: string): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  if (!id) return fail("ID inválido.");
  try {
    const { error } = await supabase.from("plans").delete().eq("id", id);
    if (error) throw error;
    revalidatePath("/planos");
    return { success: true };
  } catch (e: any) {
    console.error("deletePlanAction:", e);
    return fail(e.message || "Erro ao excluir plano. Verifique se há prestadores vinculados a ele.");
  }
}

// ─────────────────────────────────────────────────────────────────────────
// VERIFICAÇÃO DE PRESTADORES (tabelas providers + provider_documents)
// ─────────────────────────────────────────────────────────────────────────

// Aprova ou rejeita um documento específico enviado pelo prestador.
export async function updateProviderDocumentStatusAction(
  documentId: string,
  providerId: string,
  status: "aprovado" | "rejeitado"
): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  if (!documentId || !providerId) return fail("Documento inválido.");

  try {
    const { error } = await supabase
      .from("provider_documents")
      .update({ status, reviewed_at: new Date().toISOString() })
      .eq("id", documentId);
    if (error) throw error;

    revalidatePath(`/prestadores/${providerId}`);
    return { success: true };
  } catch (e: any) {
    console.error("updateProviderDocumentStatusAction:", e);
    return fail(e.message || "Erro ao atualizar o documento.");
  }
}

// Verifica (aprova) ou rejeita o cadastro do prestador como um todo. Ao
// verificar, o prestador passa a aparecer nas buscas dos clientes (a busca
// já filtra por verification_status = 'verificado' + is_available = true).
export async function updateProviderVerificationAction(
  providerId: string,
  status: "verificado" | "rejeitado" | "pendente"
): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  if (!providerId) return fail("ID inválido.");

  try {
    const patch: Record<string, any> = { verification_status: status };
    if (status === "verificado") patch.is_available = true;

    const { error } = await supabase.from("providers").update(patch).eq("id", providerId);
    if (error) throw error;

    revalidatePath("/prestadores");
    revalidatePath(`/prestadores/${providerId}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e: any) {
    console.error("updateProviderVerificationAction:", e);
    return fail(e.message || "Erro ao atualizar a verificação do prestador.");
  }
}

// ─────────────────────────────────────────────────────────────────────────
// DENÚNCIAS (tabela reports)
// ─────────────────────────────────────────────────────────────────────────

export async function updateReportStatusAction(
  id: string,
  status: "em_analise" | "resolvida" | "arquivada"
): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  if (!id) return fail("ID inválido.");
  try {
    const patch: Record<string, any> = { status };
    if (status !== "em_analise") patch.resolved_at = new Date().toISOString();
    const { error } = await supabase.from("reports").update(patch).eq("id", id);
    if (error) throw error;

    revalidatePath("/denuncias");
    return { success: true };
  } catch (e: any) {
    console.error("updateReportStatusAction:", e);
    return fail(e.message || "Erro ao atualizar a denúncia.");
  }
}

// ─────────────────────────────────────────────────────────────────────────
// SOLICITAÇÕES DE SERVIÇO (tabela service_requests)
// ─────────────────────────────────────────────────────────────────────────

export async function updateServiceRequestStatusAction(
  id: string,
  status: "concluido" | "cancelado_cliente" | "em_andamento" | "aceito",
  cancelReason?: string
): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  if (!id) return fail("ID inválido.");

  try {
    const patch: Record<string, any> = { status };
    if (status === "concluido") {
      patch.completed_at = new Date().toISOString();
    }
    if (status === "cancelado_cliente") {
      patch.cancelled_at = new Date().toISOString();
      patch.cancel_reason = cancelReason || "Cancelada pelo administrador";
    }

    const { error } = await supabase.from("service_requests").update(patch).eq("id", id);
    if (error) throw error;

    revalidatePath("/solicitacoes");
    revalidatePath(`/solicitacoes/${id}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e: any) {
    console.error("updateServiceRequestStatusAction:", e);
    return fail(e.message || "Erro ao atualizar a solicitação.");
  }
}

// ─────────────────────────────────────────────────────────────────────────
// CATEGORIAS (tabela categories)
// ─────────────────────────────────────────────────────────────────────────

function categoryPayloadFromForm(formData: FormData) {
  const name = str(formData, "name");
  const description = str(formData, "description");
  const icon = str(formData, "icon");
  const sortRaw = str(formData, "sort_order");
  const sort_order = sortRaw ? Number(sortRaw) : 0;
  const is_active = formData.get("is_active") === "on";
  return { name, description: description || null, icon: icon || null, sort_order, is_active };
}

export async function createCategoryAction(formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  try {
    const payload = categoryPayloadFromForm(formData);
    if (!payload.name) return fail("Informe o nome da categoria.");

    const { error } = await supabase.from("categories").insert(payload);
    if (error) {
      if (error.code === "23505") return fail("Já existe uma categoria com esse nome.");
      throw error;
    }

    revalidatePath("/categorias");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e: any) {
    console.error("createCategoryAction:", e);
    return fail(e.message || "Erro ao criar categoria.");
  }
}

export async function updateCategoryAction(id: string, formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  if (!id) return fail("ID inválido.");
  try {
    const payload = categoryPayloadFromForm(formData);
    if (!payload.name) return fail("Informe o nome da categoria.");

    const { error } = await supabase.from("categories").update(payload).eq("id", id);
    if (error) {
      if (error.code === "23505") return fail("Já existe uma categoria com esse nome.");
      throw error;
    }

    revalidatePath("/categorias");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e: any) {
    console.error("updateCategoryAction:", e);
    return fail(e.message || "Erro ao salvar categoria.");
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  if (!id) return fail("ID inválido.");
  try {
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) throw error;

    revalidatePath("/categorias");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e: any) {
    console.error("deleteCategoryAction:", e);
    return fail(
      e.message || "Erro ao excluir categoria. Verifique se há prestadores ou especialidades vinculados a ela."
    );
  }
}

// ─────────────────────────────────────────────────────────────────────────
// ESPECIALIDADES (tabela specialties — filhas de categories na árvore)
// ─────────────────────────────────────────────────────────────────────────

export async function createSpecialtyAction(formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  try {
    const category_id = str(formData, "category_id");
    const name = str(formData, "name");
    const is_active = formData.get("is_active") === "on";
    if (!category_id) return fail("Categoria inválida.");
    if (!name) return fail("Informe o nome da especialidade.");

    const { error } = await supabase.from("specialties").insert({ category_id, name, is_active });
    if (error) {
      if (error.code === "23505") return fail("Já existe uma especialidade com esse nome nessa categoria.");
      throw error;
    }

    revalidatePath("/categorias");
    return { success: true };
  } catch (e: any) {
    console.error("createSpecialtyAction:", e);
    return fail(e.message || "Erro ao criar especialidade.");
  }
}

export async function updateSpecialtyAction(id: string, formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  if (!id) return fail("ID inválido.");
  try {
    const name = str(formData, "name");
    const is_active = formData.get("is_active") === "on";
    if (!name) return fail("Informe o nome da especialidade.");

    const { error } = await supabase.from("specialties").update({ name, is_active }).eq("id", id);
    if (error) {
      if (error.code === "23505") return fail("Já existe uma especialidade com esse nome nessa categoria.");
      throw error;
    }

    revalidatePath("/categorias");
    return { success: true };
  } catch (e: any) {
    console.error("updateSpecialtyAction:", e);
    return fail(e.message || "Erro ao salvar especialidade.");
  }
}

// Só exclui se não houver NADA vinculado à especialidade — checa
// explicitamente antes de tentar o delete, pra devolver uma mensagem clara
// em vez de deixar o Postgres estourar um erro de FK violation cru.
export async function deleteSpecialtyAction(id: string): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  if (!id) return fail("ID inválido.");
  try {
    const [profVinc, pricingVinc, requestVinc] = await Promise.all([
      supabase.from("provider_specialties").select("*", { count: "exact", head: true }).eq("specialty_id", id),
      supabase.from("provider_pricing").select("*", { count: "exact", head: true }).eq("specialty_id", id),
      supabase.from("service_requests").select("*", { count: "exact", head: true }).eq("specialty_id", id),
    ]);

    const totalVinculos = (profVinc.count ?? 0) + (pricingVinc.count ?? 0) + (requestVinc.count ?? 0);
    if (totalVinculos > 0) {
      const partes: string[] = [];
      if (profVinc.count) partes.push(`${profVinc.count} prestador(es)`);
      if (pricingVinc.count) partes.push(`${pricingVinc.count} preço(s) cadastrado(s)`);
      if (requestVinc.count) partes.push(`${requestVinc.count} solicitação(ões)`);
      return fail(`Não é possível excluir: há ${partes.join(", ")} vinculado(s) a essa especialidade.`);
    }

    const { error } = await supabase.from("specialties").delete().eq("id", id);
    if (error) throw error;

    revalidatePath("/categorias");
    return { success: true };
  } catch (e: any) {
    console.error("deleteSpecialtyAction:", e);
    return fail(e.message || "Erro ao excluir especialidade.");
  }
}
// ─────────────────────────────────────────────────────────────────────────
// CONFIGURAÇÕES DA PLATAFORMA (tabela platform_settings, chave/valor jsonb)
// ─────────────────────────────────────────────────────────────────────────
// Usada, entre outras coisas, pela Edge Function `create-charge` do app pra
// saber quanto reter de comissão em cada cobrança nova
// (`platform_commission_pct`, lido em tempo real a cada cobrança — nenhum
// deploy é necessário pra mudança fazer efeito). Ver supabase/PAGAMENTOS.md
// no projeto do app para o restante do fluxo de pagamento.

// Chaves numéricas conhecidas: validamos formato antes de gravar, já que o
// valor vira jsonb (número "cru", sem aspas).
const NUMERIC_SETTINGS: Record<string, { min?: number; max?: number }> = {
  platform_commission_pct: { min: 0, max: 100 },
  withdrawal_hold_hours: { min: 0 },
  cancellation_fee_pct: { min: 0, max: 100 },
  asaas_fee_pix_fixed: { min: 0 },
  asaas_fee_card_pct: { min: 0, max: 100 },
  asaas_fee_card_fixed: { min: 0 },
};

// Chaves booleanas conhecidas (checkbox na tela de Configurações).
const BOOLEAN_SETTINGS = new Set(["allow_provider_signup", "require_document_verification", "require_review_after_service"]);

export async function updatePlatformSettingAction(key: string, formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured || !supabase) return fail("Supabase não configurado.");
  if (!key) return fail("Configuração inválida.");

  try {
    let value: unknown;

    if (BOOLEAN_SETTINGS.has(key)) {
      value = formData.get(key) === "on";
    } else if (NUMERIC_SETTINGS[key]) {
      const raw = str(formData, key).replace(",", ".");
      const num = Number(raw);
      if (raw === "" || Number.isNaN(num)) return fail("Informe um número válido.");
      const { min, max } = NUMERIC_SETTINGS[key];
      if (min !== undefined && num < min) return fail(`O valor mínimo é ${min}.`);
      if (max !== undefined && num > max) return fail(`O valor máximo é ${max}.`);
      value = num;
    } else {
      value = str(formData, key);
      if (!value) return fail("Informe um valor.");
    }

    const { error } = await supabase
      .from("platform_settings")
      .upsert({ key, value }, { onConflict: "key" });
    if (error) throw error;

    revalidatePath("/configuracoes");
    revalidatePath("/financeiro");
    return { success: true };
  } catch (e: any) {
    console.error("updatePlatformSettingAction:", e);
    return fail(e.message || "Erro ao salvar configuração.");
  }
}
