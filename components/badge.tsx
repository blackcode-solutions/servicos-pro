import clsx from "clsx";

type Tone = "good" | "warn" | "bad" | "neutral" | "accent";

const toneMap: Record<Tone, string> = {
  good: "bg-good-light text-good",
  warn: "bg-warn-light text-warn",
  bad: "bg-bad-light text-bad",
  neutral: "bg-surface text-ink-500",
  accent: "bg-accent-light text-accent",
};

// Mapeia os enums do banco (status/verification/etc.) para o tom visual certo.
const statusToneMap: Record<string, Tone> = {
  ativo: "good",
  verificado: "good",
  concluido: "good",
  concluida: "good",
  aceito: "accent",
  em_andamento: "accent",
  aguardando_aceite: "warn",
  pendente: "warn",
  em_analise: "warn",
  enviado: "warn",
  aprovado: "good",
  bloqueado: "bad",
  rejeitado: "bad",
  falhou: "bad",
  cancelado_cliente: "bad",
  cancelado_prestador: "bad",
  recusado: "bad",
  no_show: "bad",
  cancelado: "bad",
  inativo: "neutral",
  arquivada: "neutral",
  resolvida: "good",
  // pagamentos (service_charges) e saques (withdrawals)
  pago: "good",
  aguardando_pagamento: "warn",
  estorno_solicitado: "warn",
  estornado: "bad",
  solicitado: "warn",
  processando: "accent",
};

const labelMap: Record<string, string> = {
  ativo: "Ativo",
  pendente: "Pendente",
  bloqueado: "Bloqueado",
  inativo: "Inativo",
  verificado: "Verificado",
  rejeitado: "Rejeitado",
  aprovado: "Aprovado",
  enviado: "Enviado",
  aguardando_aceite: "Aguardando aceite",
  aceito: "Aceito",
  em_andamento: "Em andamento",
  concluido: "Concluído",
  concluida: "Concluída",
  cancelado_cliente: "Cancelado (cliente)",
  cancelado_prestador: "Cancelado (prestador)",
  recusado: "Recusado",
  no_show: "No-show",
  em_analise: "Em análise",
  resolvida: "Resolvida",
  arquivada: "Arquivada",
  concluido_pg: "Concluído",
  falhou: "Falhou",
  estornado: "Estornado",
  // pagamentos (service_charges) e saques (withdrawals)
  pago: "Pago",
  aguardando_pagamento: "Aguardando pagamento",
  estorno_solicitado: "Estorno solicitado",
  cancelado: "Cancelado",
  solicitado: "Solicitado",
  processando: "Processando",
};

export default function Badge({
  status,
  tone,
  children,
}: {
  status?: string;
  tone?: Tone;
  children?: React.ReactNode;
}) {
  const resolvedTone = tone ?? (status ? statusToneMap[status] ?? "neutral" : "neutral");
  const label = children ?? (status ? labelMap[status] ?? status : "");
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap",
        toneMap[resolvedTone]
      )}
    >
      {label}
    </span>
  );
}