// lib/cancellation-reasons.ts
//
// Só os RÓTULOS pra exibição no admin. Os códigos precisam bater
// exatamente com CLIENT_CANCEL_REASONS / PROVIDER_CANCEL_REASONS em
// lib/supabase/cancelamento.ts do app mobile (e as duas listas espelhadas
// em supabase/functions/cancel-request/index.ts) — se adicionar um motivo
// lá, adicione aqui também.

export const CLIENT_CANCEL_REASON_LABELS: Record<string, string> = {
  mudei_de_ideia: "Mudou de ideia / não precisa mais do serviço",
  prestador_demorou: "O prestador demorou muito para chegar",
  encontrei_outro_profissional: "Encontrou outro profissional",
  valor_acima_esperado: "O valor ficou acima do esperado",
  nao_me_senti_seguro: "Não se sentiu seguro(a) com o prestador",
  endereco_mudou: "O endereço ou local do serviço mudou",
  emergencia_pessoal: "Emergência pessoal",
  combinou_fora_do_app: "Combinaram o cancelamento por fora (telefone/chat)",
  erro_ao_criar_solicitacao: "Erro ao criar a solicitação",
  comportamento_inadequado_prestador: "Comportamento inadequado do prestador",
  outro: "Outro",
};

export const PROVIDER_CANCEL_REASON_LABELS: Record<string, string> = {
  imprevisto_pessoal: "Imprevisto ou emergência pessoal",
  problema_veiculo: "Problema com veículo/transporte",
  endereco_dificil_acesso: "Endereço de difícil acesso ou não localizado",
  cliente_nao_estava_no_local: "O cliente não estava no local",
  combinou_fora_do_app: "Combinaram o cancelamento por fora (telefone/chat)",
  escopo_diferente_do_combinado: "O serviço pedido era diferente do combinado",
  risco_seguranca_local: "Risco de segurança no local",
  condicoes_inadequadas: "Condições do ambiente inadequadas para o serviço",
  problema_saude: "Problema de saúde",
  comportamento_inadequado_cliente: "Comportamento inadequado do cliente",
  outro: "Outro",
};

export function cancellationReasonLabel(cancelledBy: "cliente" | "prestador", code: string): string {
  const map = cancelledBy === "cliente" ? CLIENT_CANCEL_REASON_LABELS : PROVIDER_CANCEL_REASON_LABELS;
  return map[code] ?? code;
}

export const CANCELLED_BY_LABELS: Record<string, string> = {
  cliente: "Cliente",
  prestador: "Prestador",
};

export const FEE_STATUS_LABELS: Record<string, string> = {
  pendente: "Pendente",
  pago: "Paga",
  dispensado: "Dispensada",
};
