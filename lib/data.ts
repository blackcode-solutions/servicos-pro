import { supabase, isSupabaseConfigured } from "./supabase/admin";
import * as mock from "./mock-data";

// ─── HELPERS ──────────────────────────────────────────────────────────────

function unwrapProvider(p: any) {
  const profile = Array.isArray(p.profile) ? p.profile[0] : p.profile;
  const category = Array.isArray(p.category) ? p.category[0] : p.category;
  const specialties = (p.provider_specialties ?? []).map((x: any) => {
    const s = Array.isArray(x.specialty) ? x.specialty[0] : x.specialty;
    return s?.name ?? "";
  }).filter(Boolean);
  return {
    ...p,
    full_name: profile?.full_name ?? p.full_name ?? "Sem nome",
    email: profile?.email ?? p.email ?? "—",
    phone: profile?.phone ?? p.phone ?? "—",
    city: profile?.city ?? p.city ?? "—",
    state: profile?.state ?? p.state ?? "—",
    status: profile?.status ?? p.status ?? "ativo",
    category: category?.name ?? p.category ?? "—",
    specialties: p.specialties ?? specialties,
    avatar_url: profile?.avatar_url ?? p.avatar_url ?? null
  };
}

function handleSupabaseError(error: any, fallback: any) {
  console.error("Supabase error:", error);
  return fallback;
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────

export async function getDashboardStats() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.dashboardStats;
  }

  try {
    const [usuarios, prestadores, solicitacoes, servicosConcluidos] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("providers").select("*", { count: "exact", head: true }),
      supabase.from("service_requests").select("*", { count: "exact", head: true }),
      supabase.from("service_requests").select("*", { count: "exact", head: true }).eq("status", "concluido")
    ]);

    return {
      usuarios: { value: usuarios.count ?? 0, delta: "" },
      prestadores: { value: prestadores.count ?? 0, delta: "" },
      solicitacoes: { value: solicitacoes.count ?? 0, delta: "" },
      servicosConcluidos: { value: servicosConcluidos.count ?? 0, delta: "" }
    };
  } catch (error) {
    return handleSupabaseError(error, mock.dashboardStats);
  }
}

export async function getWeeklyRequests() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.weeklyRequests;
  }

  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6); // inclui hoje = 7 dias no total
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
      .from("service_requests")
      .select("created_at")
      .gte("created_at", sevenDaysAgo.toISOString());

    if (error) throw error;

    // monta os 7 dias corridos (do mais antigo pro mais recente), com data como label
    const days: { key: string; day: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10); // YYYY-MM-DD, usado só pra bater com created_at
      const label = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "");
      days.push({ key, day: label, value: 0 });
    }

    (data ?? []).forEach((req: any) => {
      const key = new Date(req.created_at).toISOString().slice(0, 10);
      const bucket = days.find((d) => d.key === key);
      if (bucket) bucket.value++;
    });

    return days.map(({ day, value }) => ({ day, value }));
  } catch (error) {
    return handleSupabaseError(error, mock.weeklyRequests);
  }
}

export async function getRevenueByCategory() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.revenueByCategory;
  }

  try {
    const { data, error } = await supabase
      .from("transactions")
      .select(`
        amount,
        request_id,
        service_requests!inner (
          category_id,
          categories!inner (name)
        )
      `)
      .eq("status", "concluido")
      .eq("type", "pagamento_servico");

    if (error) throw error;

    const categoriesMap = new Map<string, number>();
    data?.forEach((t: any) => {
      const categoryName = t.service_requests?.categories?.name || "Outros";
      const current = categoriesMap.get(categoryName) || 0;
      categoriesMap.set(categoryName, current + Number(t.amount));
    });

    return Array.from(categoriesMap.entries()).map(([name, value]) => ({
      name,
      value
    }));
  } catch (error) {
    return handleSupabaseError(error, mock.revenueByCategory);
  }
}

// ─── CATEGORIES ──────────────────────────────────────────────────────────

export async function getCategories() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.categories;
  }

  try {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order");

    if (error) throw error;

    const categoriesWithCount = await Promise.all(
      (data || []).map(async (c) => {
        const { count, error: countError } = await supabase!
          .from("providers")
          .select("*", { count: "exact", head: true })
          .eq("category_id", c.id);

        return {
          ...c,
          providerCount: countError ? 0 : (count ?? 0),
          status: c.is_active ? "ativo" : "inativo"
        };
      })
    );
    return categoriesWithCount;
  } catch (error) {
    return handleSupabaseError(error, mock.categories);
  }
}

// ─── Categorias + especialidades em árvore (tela /categorias) ─────────────
// Cada especialidade traz `usageCount`: soma de vínculos em
// provider_specialties + provider_pricing + service_requests — é o que
// decide, na UI, se o botão de excluir fica habilitado ou não.
export async function getCategoriesWithSpecialties() {
  if (!isSupabaseConfigured || !supabase) {
    return (mock.categories ?? []).map((c: any) => ({ ...c, specialties: [] }));
  }

  try {
    const { data: categories, error: catError } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order");
    if (catError) throw catError;

    const { data: specialties, error: specError } = await supabase
      .from("specialties")
      .select("*")
      .order("name");
    if (specError) throw specError;

    const specialtyIds = (specialties ?? []).map((s: any) => s.id);

    // conta vínculos por specialty_id nas 3 tabelas que referenciam specialties,
    // em paralelo, e reduz num Map<specialty_id, count>
    const countUsage = async (table: string) => {
      const counts = new Map<string, number>();
      if (!specialtyIds.length) return counts;
      const { data, error } = await supabase!
        .from(table)
        .select("specialty_id")
        .in("specialty_id", specialtyIds);
      if (error || !data) return counts;
      for (const row of data as any[]) {
        counts.set(row.specialty_id, (counts.get(row.specialty_id) ?? 0) + 1);
      }
      return counts;
    };

    const [provSpecCounts, pricingCounts, requestCounts] = await Promise.all([
      countUsage("provider_specialties"),
      countUsage("provider_pricing"),
      countUsage("service_requests"),
    ]);

    const specialtiesWithUsage = (specialties ?? []).map((s: any) => ({
      ...s,
      usageCount:
        (provSpecCounts.get(s.id) ?? 0) + (pricingCounts.get(s.id) ?? 0) + (requestCounts.get(s.id) ?? 0),
      providerUsage: provSpecCounts.get(s.id) ?? 0,
    }));

    return (categories ?? []).map((c: any) => ({
      ...c,
      status: c.is_active ? "ativo" : "inativo",
      specialties: specialtiesWithUsage.filter((s: any) => s.category_id === c.id),
    }));
  } catch (error) {
    console.error("Erro ao buscar categorias com especialidades:", error);
    return (mock.categories ?? []).map((c: any) => ({ ...c, specialties: [] }));
  }
}

// ─── CLIENTS ─────────────────────────────────────────────────────────────

export async function getClients() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.clientProfiles;
  }

  try {
    const { data, error } = await supabase
  .from("profiles")
  .select("*")
  .in("role", ["cliente", "admin"])
  .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    return handleSupabaseError(error, mock.clientProfiles);
  }
}

// Todos os perfis (cliente, prestador e admin) — usado na tela /usuarios, que
// é a listagem geral de cadastros da plataforma (não só clientes).
export async function getUsers() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.clientProfiles.map((c: any) => ({ ...c, role: c.role ?? "cliente" }));
  }

  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data || [];
  } catch (error) {
    return handleSupabaseError(
      error,
      mock.clientProfiles.map((c: any) => ({ ...c, role: c.role ?? "cliente" }))
    );
  }
}

// ─── PROVIDERS ───────────────────────────────────────────────────────────

export async function getProviders() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.providers;
  }

  try {
    const { data, error } = await supabase
      .from("providers")
      .select(`
        *,
        profile:profiles!providers_id_fkey(
          id, 
          full_name, 
          email, 
          phone, 
          city, 
          state, 
          status, 
          created_at,
          avatar_url
        ),
        category:categories(id, name),
        provider_specialties(
          specialty:specialties(id, name)
        )
      `)
      // .order("rating_avg", { ascending: false });

    if (error) {
      console.error("Erro detalhado:", error);
      throw error;
    }
    return (data || []).map(unwrapProvider);
  } catch (error) {
    return handleSupabaseError(error, mock.providers);
  }
}

export async function getProviderById(id: string) {
  if (!isSupabaseConfigured || !supabase) {
    const providers = mock.providers;
    return providers.find((p: any) => p.id === id) ?? providers[0];
  }

  try {
    // 🔧 CORRIGIDO: Especifica o relacionamento 1:1
    const { data, error } = await supabase
      .from("providers")
      .select(`
        *,
        profile:profiles!providers_id_fkey(
          id, 
          full_name, 
          email, 
          phone, 
          city, 
          state, 
          status, 
          created_at,
          avatar_url
        ),
        category:categories(id, name),
        provider_specialties(
          specialty:specialties(id, name)
        ),
        provider_photos(*),
        provider_pricing(*),
        provider_availability(*),
        provider_documents(*)
      `)
      .eq("id", id)
      .single();

    if (error) throw error;

    // gera URLs assinadas (curta duração) para os documentos, que ficam num
    // bucket privado — só assim o admin consegue abrir o arquivo pra revisar
    const documents = await Promise.all(
      (data.provider_documents ?? []).map(async (doc: any) => {
        if (!doc.storage_path) return { ...doc, signed_url: null };
        try {
          const { data: signed, error: signedError } = await supabase!.storage
            .from("provider-documents")
            .createSignedUrl(doc.storage_path, 60 * 10); // 10 minutos
          if (signedError) throw signedError;
          return { ...doc, signed_url: signed?.signedUrl ?? null };
        } catch (e) {
          console.error("Error signing document url:", e);
          return { ...doc, signed_url: null };
        }
      })
    );

    return { ...unwrapProvider(data), documents };
  } catch (error) {
    console.error("Error fetching provider:", error);
    const providers = mock.providers;
    return providers.find((p: any) => p.id === id) ?? providers[0];
  }
}

// ─── PRESTADORES: contagem por status de verificação (filtro da tela) ─────

export async function getProviderVerificationCounts() {
  if (!isSupabaseConfigured || !supabase) {
    return { verificado: 0, pendente: 0, rejeitado: 0 };
  }

  try {
    const [verificado, pendente, rejeitado] = await Promise.all([
      supabase.from("providers").select("*", { count: "exact", head: true }).eq("verification_status", "verificado"),
      supabase.from("providers").select("*", { count: "exact", head: true }).eq("verification_status", "pendente"),
      supabase.from("providers").select("*", { count: "exact", head: true }).eq("verification_status", "rejeitado"),
    ]);
    return {
      verificado: verificado.count ?? 0,
      pendente: pendente.count ?? 0,
      rejeitado: rejeitado.count ?? 0,
    };
  } catch (error) {
    console.error("Erro ao contar prestadores por verificação:", error);
    return { verificado: 0, pendente: 0, rejeitado: 0 };
  }
}

// ─── SERVICE REQUESTS ───────────────────────────────────────────────────

export async function getServiceRequests() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.serviceRequests;
  }

  try {
    const { data, error } = await supabase
      .from("service_requests")
      .select(`
        *,
        category:categories(id, name),
        specialty:specialties(id, name),
        client:profiles!service_requests_client_id_fkey(
          id, 
          full_name, 
          phone
        ),
        provider:providers!service_requests_provider_id_fkey(
          id,
          headline,
          profile:profiles!providers_id_fkey(
            full_name
          )
        )
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return (data || []).map((r: any) => {
      const pp = Array.isArray(r.provider?.profile)
        ? r.provider.profile[0]
        : r.provider?.profile;
      
      return {
        ...r,
        client: r.client?.full_name ?? "—",
        clientPhone: r.client?.phone ?? "—",
        provider: pp?.full_name ?? r.provider?.headline ?? "—",
        category: r.category?.name ?? "—",
        specialty: r.specialty?.name ?? "—",
        budgetMin: r.budget_min,
        budgetMax: r.budget_max,
        agreedPrice: r.agreed_price,
        address: r.address_text ?? "Localização cadastrada",
        desiredDate: r.desired_date,
        desiredPeriod: r.desired_period,
        createdAt: r.created_at,
        timeline: []
      };
    });
  } catch (error) {
    return handleSupabaseError(error, mock.serviceRequests);
  }
}

export async function getServiceRequestById(id: string) {
  if (!isSupabaseConfigured || !supabase) {
    const requests = mock.serviceRequests;
    return requests.find((r: any) => r.id === id) ?? requests[0];
  }

  try {
    // 🔧 CORRIGIDO: Especifica os relacionamentos
    const { data, error } = await supabase
      .from("service_requests")
      .select(`
        *,
        category:categories(id, name),
        specialty:specialties(id, name),
        client:profiles!service_requests_client_id_fkey(
          id, 
          full_name, 
          phone, 
          email
        ),
        provider:providers!service_requests_provider_id_fkey(
          id,
          headline,
          profile:profiles!providers_id_fkey(
            full_name, 
            phone, 
            email
          )
        ),
        request_status_history(*),
        messages(*),
        reviews(*),
        transactions(*)
      `)
      .eq("id", id)
      .single();

    if (error) throw error;

    const providerProfile = Array.isArray(data.provider?.profile)
      ? data.provider.profile[0]
      : data.provider?.profile;

    const statusLabels: Record<string, string> = {
      aguardando_aceite: "Solicitação criada",
      aceito: "Aceita pelo prestador",
      em_andamento: "Serviço em andamento",
      concluido: "Serviço concluído",
      cancelado_cliente: "Cancelada pelo cliente",
      cancelado_prestador: "Cancelada pelo prestador",
      recusado: "Recusada",
      no_show: "Não compareceu",
    };

    const history = (data.request_status_history ?? [])
      .slice()
      .sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    // se ainda não há histórico registrado, monta uma timeline básica a partir
    // do status atual para a tela não ficar vazia
    const timeline = history.length
      ? history.map((h: any) => ({
          label: statusLabels[h.to_status] ?? h.to_status,
          done: true,
          date: new Date(h.created_at).toLocaleDateString("pt-BR"),
        }))
      : [
          { label: "Solicitação criada", done: true, date: new Date(data.created_at).toLocaleDateString("pt-BR") },
          { label: statusLabels[data.status] ?? data.status, done: true, date: null },
        ];

    return {
      ...data,
      client: data.client?.full_name ?? "—",
      clientPhone: data.client?.phone ?? "—",
      provider: providerProfile?.full_name ?? data.provider?.headline ?? "—",
      providerPhone: providerProfile?.phone ?? "—",
      category: data.category?.name ?? "—",
      specialty: data.specialty?.name ?? "—",
      budgetMin: data.budget_min,
      budgetMax: data.budget_max,
      agreedPrice: data.agreed_price,
      address: data.address_text ?? "Localização cadastrada",
      desiredDate: data.desired_date,
      desiredPeriod: data.desired_period,
      createdAt: data.created_at,
      timeline,
    };
  } catch (error) {
    console.error("Error fetching request:", error);
    const requests = mock.serviceRequests;
    return requests.find((r: any) => r.id === id) ?? requests[0];
  }
}

// ─── REVIEWS ────────────────────────────────────────────────────────────

export async function getReviews() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.reviews;
  }

  try {
    const { data, error } = await supabase
      .from("reviews")
      .select(`
        *,
        reviewer:profiles!reviews_reviewer_id_fkey(full_name),
        reviewee:profiles!reviews_reviewee_id_fkey(full_name)
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return (data || []).map((r: any) => ({
      ...r,
      reviewer: r.reviewer?.full_name ?? "—",
      reviewee: r.reviewee?.full_name ?? "—",
      overallRating: r.overall_rating,
      createdAt: r.created_at
    }));
  } catch (error) {
    return handleSupabaseError(error, mock.reviews);
  }
}

// ─── REPORTS ────────────────────────────────────────────────────────────

export async function getReports() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.reports;
  }

  try {
    const { data, error } = await supabase
      .from("reports")
      .select(`
        *,
        reporter:profiles!reports_reporter_id_fkey(full_name, email),
        reported:profiles!reports_reported_id_fkey(full_name, email),
        resolver:profiles!reports_resolved_by_fkey(full_name)
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return (data || []).map((r: any) => {
      const reporter = Array.isArray(r.reporter) ? r.reporter[0] : r.reporter;
      const reported = Array.isArray(r.reported) ? r.reported[0] : r.reported;
      const resolver = Array.isArray(r.resolver) ? r.resolver[0] : r.resolver;
      return {
        ...r,
        reporter: reporter?.full_name ?? "—",
        reporter_email: reporter?.email ?? null,
        reported: reported?.full_name ?? "—",
        reported_email: reported?.email ?? null,
        resolver: resolver?.full_name ?? null,
      };
    });
  } catch (error) {
    return handleSupabaseError(error, mock.reports);
  }
}

// ─── TRANSACTIONS ──────────────────────────────────────────────────────

export async function getTransactions() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.transactions;
  }

  try {
    // 🔧 CORRIGIDO: Especifica o relacionamento
    const { data, error } = await supabase
      .from("transactions")
      .select(`
        *,
        provider:providers!transactions_provider_id_fkey(
          id,
          profile:profiles!providers_id_fkey(full_name)
        ),
        client:profiles!transactions_client_id_fkey(full_name)
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return (data || []).map((t: any) => ({
      ...t,
      provider_name: t.provider?.profile?.full_name ?? "—",
      client_name: t.client?.full_name ?? "—"
    }));
  } catch (error) {
    return handleSupabaseError(error, mock.transactions);
  }
}

// ─── NOTIFICATIONS ─────────────────────────────────────────────────────

export async function getNotifications(userId?: string) {
  if (!isSupabaseConfigured || !supabase) {
    return mock.notifications;
  }

  try {
    let query = supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false });

    if (userId) {
      query = query.eq("profile_id", userId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  } catch (error) {
    return handleSupabaseError(error, mock.notifications);
  }
}

// ─── ACTIVITY LOGS ─────────────────────────────────────────────────────

export async function getActivityLogs() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.activityLogs;
  }

  try {
    const { data, error } = await supabase
      .from("activity_logs")
      .select(`
        *,
        actor:profiles!activity_logs_actor_id_fkey(full_name, email)
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return (data || []).map((log: any) => ({
      ...log,
      actor_name: log.actor?.full_name ?? "Sistema",
      actor_email: log.actor?.email ?? null
    }));
  } catch (error) {
    return handleSupabaseError(error, mock.activityLogs);
  }
}

// ─── PLANS ─────────────────────────────────────────────────────────────

export async function getPlans() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.plans;
  }

  try {
    const { data, error } = await supabase
      .from("plans")
      .select("*")
      .order("price");

    if (error) throw error;
    return data || [];
  } catch (error) {
    return handleSupabaseError(error, mock.plans);
  }
}

// ─── FINANCE STATS ────────────────────────────────────────────────────

export async function getFinanceStats() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.financeStats;
  }

  try {
    const { data: txs, error } = await supabase.from("transactions").select("type, amount, status");
    if (error) throw error;

    const sumWhere = (pred: (t: any) => boolean) =>
      (txs ?? []).filter(pred).reduce((sum: number, t: any) => sum + Number(t.amount), 0);

    const faturamentoBruto = sumWhere((t) => t.type === "pagamento_servico" && t.status === "concluido");
    const comissoes = sumWhere((t) => t.type === "comissao_plataforma" && t.status === "concluido");
    const pagamentos = sumWhere((t) => t.status === "concluido"); // total movimentado (todos os tipos concluídos)
    const cancelamentos = sumWhere((t) => t.status === "estornado");

    const fmt = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

    return {
      faturamentoBruto: { value: fmt(faturamentoBruto) },
      comissoes: { value: fmt(comissoes) },
      pagamentos: { value: fmt(pagamentos) },
      cancelamentos: { value: fmt(cancelamentos) },
    };
  } catch (error) {
    return handleSupabaseError(error, mock.financeStats);
  }
}

// ─── REPORT STATS (Relatórios: indicadores gerais da plataforma) ──────

export async function getReportStats() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.reportStats;
  }

  try {
    const [{ count: usuarios }, { count: prestadores }, { data: requests }, { data: reviews }] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("providers").select("*", { count: "exact", head: true }),
      supabase.from("service_requests").select("status, agreed_price"),
      supabase.from("reviews").select("overall_rating"),
    ]);

    const list = requests ?? [];
    const total = list.length;
    const concluidos = list.filter((r: any) => r.status === "concluido").length;
    const aceitos = list.filter((r: any) => ["aceito", "em_andamento", "concluido"].includes(r.status)).length;

    const precos = list
      .filter((r: any) => r.status === "concluido" && r.agreed_price != null)
      .map((r: any) => Number(r.agreed_price));
    const ticketMedio = precos.length ? precos.reduce((a: number, b: number) => a + b, 0) / precos.length : 0;

    const notas = (reviews ?? []).map((r: any) => Number(r.overall_rating)).filter((n: number) => !isNaN(n));
    const avaliacaoMedia = notas.length ? notas.reduce((a: number, b: number) => a + b, 0) / notas.length : 0;

    return {
      usuarios: { value: usuarios ?? 0 },
      prestadores: { value: prestadores ?? 0 },
      solicitacoes: { value: total },
      servicosConcluidos: { value: concluidos },
      taxaAceitacao: { value: total ? `${Math.round((aceitos / total) * 100)}%` : "0%" },
      taxaConclusao: { value: total ? `${Math.round((concluidos / total) * 100)}%` : "0%" },
      ticketMedio: { value: ticketMedio.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) },
      avaliacaoMedia: { value: avaliacaoMedia ? avaliacaoMedia.toFixed(1).replace(".", ",") : "—" },
    };
  } catch (error) {
    return handleSupabaseError(error, mock.reportStats);
  }
}

// ─── TOP PRESTADORES (ranking usado em Relatórios) ─────────────────────────

export async function getTopProviders(limit = 5) {
  if (!isSupabaseConfigured || !supabase) {
    return mock.providers
      .slice()
      .sort((a: any, b: any) => (b.rating_avg - a.rating_avg) || (b.completed_services_count - a.completed_services_count))
      .slice(0, limit);
  }

  try {
    const { data, error } = await supabase
      .from("providers")
      .select(`
        *,
        profile:profiles!providers_id_fkey(id, full_name, city, state),
        category:categories(id, name)
      `)
      .order("rating_avg", { ascending: false })
      .order("completed_services_count", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return (data || []).map(unwrapProvider);
  } catch (error) {
    return handleSupabaseError(error, mock.providers.slice(0, limit));
  }
}

// ─── SOLICITAÇÕES POR STATUS (para gráfico/lista em Relatórios) ───────────

export async function getRequestsStatusBreakdown() {
  if (!isSupabaseConfigured || !supabase) {
    const map = new Map<string, number>();
    mock.serviceRequests.forEach((r: any) => map.set(r.status, (map.get(r.status) || 0) + 1));
    return Array.from(map.entries()).map(([status, count]) => ({ status, count }));
  }

  try {
    const { data, error } = await supabase.from("service_requests").select("status");
    if (error) throw error;

    const map = new Map<string, number>();
    (data || []).forEach((r: any) => map.set(r.status, (map.get(r.status) || 0) + 1));
    return Array.from(map.entries())
      .map(([status, count]) => ({ status, count }))
      .sort((a, b) => b.count - a.count);
  } catch (error) {
    return handleSupabaseError(error, []);
  }
}

// ─── USUÁRIOS POR CIDADE (top cidades para Relatórios) ────────────────────

export async function getUsersByCity(limit = 6) {
  if (!isSupabaseConfigured || !supabase) {
    const map = new Map<string, number>();
    mock.clientProfiles.forEach((c: any) => map.set(c.city, (map.get(c.city) || 0) + 1));
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, limit);
  }

  try {
    const { data, error } = await supabase.from("profiles").select("city");
    if (error) throw error;

    const map = new Map<string, number>();
    (data || []).forEach((r: any) => {
      const city = r.city || "Não informado";
      map.set(city, (map.get(city) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, limit);
  } catch (error) {
    return handleSupabaseError(error, []);
  }
}

// ─── NOVOS USUÁRIOS NOS ÚLTIMOS 7 DIAS (tendência para Relatórios) ────────

export async function getNewUsersTrend() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.weeklyRequests;
  }

  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
      .from("profiles")
      .select("created_at")
      .gte("created_at", sevenDaysAgo.toISOString());

    if (error) throw error;

    const days: { key: string; day: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "");
      days.push({ key, day: label, value: 0 });
    }

    (data ?? []).forEach((u: any) => {
      const key = new Date(u.created_at).toISOString().slice(0, 10);
      const bucket = days.find((d) => d.key === key);
      if (bucket) bucket.value++;
    });

    return days.map(({ day, value }) => ({ day, value }));
  } catch (error) {
    return handleSupabaseError(error, mock.weeklyRequests);
  }
}

// ─── DENÚNCIAS: contagem por status (usada em cards/filtros de Denúncias) ──

export async function getComplaintStatusCounts() {
  if (!isSupabaseConfigured || !supabase) {
    return { emAnalise: 0, resolvida: 0, arquivada: 0 };
  }

  try {
    const [emAnalise, resolvida, arquivada] = await Promise.all([
      supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "em_analise"),
      supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "resolvida"),
      supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "arquivada"),
    ]);
    return {
      emAnalise: emAnalise.count ?? 0,
      resolvida: resolvida.count ?? 0,
      arquivada: arquivada.count ?? 0,
    };
  } catch (error) {
    console.error("Erro ao contar denúncias por status:", error);
    return { emAnalise: 0, resolvida: 0, arquivada: 0 };
  }
}

// ─── PLATFORM SETTINGS ───────────────────────────────────────────────

export async function getPlatformSettings() {
  if (!isSupabaseConfigured || !supabase) {
    return mock.platformSettings;
  }

  try {
    const { data, error } = await supabase
      .from("platform_settings")
      .select("*");

    if (error) throw error;

    return Object.fromEntries(
      (data || []).map((r: any) => [r.key, r.value])
    );
  } catch (error) {
    return handleSupabaseError(error, mock.platformSettings);
  }
}

// ─── FAVORITES ────────────────────────────────────────────────────────

export async function getFavorites(clientId: string) {
  if (!isSupabaseConfigured || !supabase) {
    return [];
  }

  try {
    // 🔧 CORRIGIDO: Especifica o relacionamento
    const { data, error } = await supabase
      .from("favorites")
      .select(`
        provider_id,
        providers!inner(
          id,
          headline,
          rating_avg,
          profile:profiles!providers_id_fkey(
            full_name, 
            avatar_url
          ),
          category:categories(name)
        )
      `)
      .eq("client_id", clientId);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching favorites:", error);
    return [];
  }
}

// ─── PROVIDER STATS ──────────────────────────────────────────────────

export async function getProviderStats(providerId: string) {
  if (!isSupabaseConfigured || !supabase) {
    return { totalServices: 0, completedServices: 0, totalRevenue: 0, averageRating: 0 };
  }

  try {
    const [services, revenue, provider] = await Promise.all([
      supabase
        .from("service_requests")
        .select("*", { count: "exact" })
        .eq("provider_id", providerId),
      supabase
        .from("transactions")
        .select("amount")
        .eq("provider_id", providerId)
        .eq("status", "concluido")
        .eq("type", "pagamento_servico"),
      supabase
        .from("providers")
        .select("rating_avg")
        .eq("id", providerId)
        .single()
    ]);

    const completed = services.data?.filter((s: any) => s.status === "concluido").length ?? 0;
    const totalRevenue = (revenue.data || []).reduce((sum: number, t: any) => sum + Number(t.amount), 0);

    return {
      totalServices: services.count ?? 0,
      completedServices: completed,
      totalRevenue: totalRevenue,
      averageRating: provider.data?.rating_avg ?? 0
    };
  } catch (error) {
    console.error("Error fetching provider stats:", error);
    return { totalServices: 0, completedServices: 0, totalRevenue: 0, averageRating: 0 };
  }
}

// ─── SEARCH ───────────────────────────────────────────────────────────

export async function searchProviders({
  categoryId,
  specialtyId,
  lat,
  lng,
  radiusKm = 20,
  query = "",
  ratingMin = 0,
  limit = 20
}: {
  categoryId?: string;
  specialtyId?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  query?: string;
  ratingMin?: number;
  limit?: number;
}) {
  if (!isSupabaseConfigured || !supabase) {
    return mock.providers.slice(0, limit);
  }

  try {
    // 🔧 CORRIGIDO: Especifica o relacionamento
    let queryBuilder = supabase
      .from("providers")
      .select(`
        *,
        profile:profiles!providers_id_fkey(
          id, 
          full_name, 
          email, 
          phone, 
          city, 
          state, 
          status, 
          avatar_url
        ),
        category:categories(id, name),
        provider_specialties(
          specialty:specialties(id, name)
        )
      `)
      .eq("is_available", true)
      .eq("verification_status", "verificado")
      .gte("rating_avg", ratingMin);

    if (categoryId) {
      queryBuilder = queryBuilder.eq("category_id", categoryId);
    }

    if (specialtyId) {
      queryBuilder = queryBuilder.eq("provider_specialties.specialty_id", specialtyId);
    }

    if (query) {
      queryBuilder = queryBuilder.ilike("headline", `%${query}%`);
    }

    if (lat && lng) {
      const { data: nearby } = await supabase
        .rpc("nearby_providers", {
          p_category_id: categoryId || null,
          p_lat: lat,
          p_lng: lng,
          p_radius_km: radiusKm
        });

      if (nearby && nearby.length > 0) {
        const providerIds = nearby.map((p: any) => p.provider_id);
        queryBuilder = queryBuilder.in("id", providerIds);
      }
    }

    const { data, error } = await queryBuilder.limit(limit);

    if (error) throw error;
    return (data || []).map(unwrapProvider);
  } catch (error) {
    console.error("Error searching providers:", error);
    return mock.providers.slice(0, limit);
  }
}