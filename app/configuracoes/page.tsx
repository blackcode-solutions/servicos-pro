import Topbar from "@/components/topbar";
import Card from "@/components/card";
import SettingRow from "@/components/setting-row";
import { getPlatformSettings } from "@/lib/data";

// Metadados (rótulo, descrição, tipo de campo) das chaves conhecidas de
// platform_settings. Qualquer chave nova que apareça no banco e não esteja
// aqui ainda é exibida (como campo de texto genérico), pra tela nunca
// esconder uma configuração existente.
const KNOWN_SETTINGS: Record<
  string,
  { label: string; description?: string; type: "text" | "number" | "boolean" | "select"; options?: { value: string; label: string }[]; suffix?: string }
> = {
  platform_commission_pct: {
    label: "Comissão da plataforma",
    description: "Percentual retido em toda cobrança paga por Pix ou cartão. Vale a partir da próxima cobrança criada, sem precisar de deploy.",
    type: "number",
    suffix: "%",
  },
  active_payment_gateway: {
    label: "Gateway de pagamento ativo",
    description: "Quem processa as cobranças e os saques hoje.",
    type: "select",
    options: [
      { value: "asaas", label: "Asaas" },
      { value: "pagarme", label: "Pagar.me" },
    ],
  },
  withdrawal_hold_hours: {
    label: "Carência para saque",
    description: "Horas entre o pagamento cair e o prestador poder sacar.",
    type: "number",
    suffix: "horas",
  },
  cancellation_fee_pct: {
    label: "Taxa de cancelamento",
    description:
      "Percentual do valor do serviço cobrado de quem cancelar (cliente ou prestador) depois que o prestador já chegou no local.",
    type: "number",
    suffix: "%",
  },
  asaas_fee_pix_fixed: {
    label: "Taxa do gateway — Pix",
    description:
      "Valor fixo (R$) que o gateway ativo desconta por cobrança recebida via Pix. Usado só para estimar o valor líquido mostrado ao prestador — não altera o valor real repassado pelo gateway.",
    type: "number",
    suffix: "R$",
  },
  asaas_fee_card_pct: {
    label: "Taxa do gateway — Cartão (%)",
    description: "Percentual que o gateway ativo desconta por cobrança no cartão de crédito à vista.",
    type: "number",
    suffix: "%",
  },
  asaas_fee_card_fixed: {
    label: "Taxa do gateway — Cartão (fixo)",
    description: "Valor fixo (R$) adicional que o gateway ativo desconta por cobrança no cartão.",
    type: "number",
    suffix: "R$",
  },
  platform_name: { label: "Nome da plataforma", type: "text" },
  support_email: { label: "E-mail de suporte", type: "text" },
  support_phone: { label: "Telefone de suporte", type: "text" },
  currency: { label: "Moeda", type: "text" },
  language: { label: "Idioma", type: "text" },
  allow_provider_signup: { label: "Permitir cadastro de novos prestadores", type: "boolean" },
  require_document_verification: { label: "Exigir verificação de documentos", type: "boolean" },
  require_review_after_service: { label: "Exigir avaliação após o serviço", type: "boolean" },
};

// Ordem de exibição: financeiro/pagamento primeiro (o que mais muda), resto depois.
const PRIORITY_ORDER = [
  "platform_commission_pct",
  "active_payment_gateway",
  "withdrawal_hold_hours",
  "cancellation_fee_pct",
  "asaas_fee_pix_fixed",
  "asaas_fee_card_pct",
  "asaas_fee_card_fixed",
];

export default async function Page() {
  const settings: any = await getPlatformSettings();
  const keys = Object.keys(settings);
  const ordered = [
    ...PRIORITY_ORDER.filter((k) => keys.includes(k)),
    ...keys.filter((k) => !PRIORITY_ORDER.includes(k)),
  ];

  return (
    <>
      <Topbar title="Configurações" subtitle="Configurações da plataforma" />
      <main className="p-6 space-y-6">
        <Card title="Pagamentos e comissão">
          <div className="divide-y divide-surface-border">
            {ordered
              .filter((k) => PRIORITY_ORDER.includes(k))
              .map((k) => {
                const meta = KNOWN_SETTINGS[k];
                return (
                  <SettingRow
                    key={k}
                    settingKey={k}
                    label={meta?.label ?? k}
                    description={meta?.description}
                    value={settings[k]}
                    type={meta?.type ?? "text"}
                    options={meta?.options}
                    suffix={meta?.suffix}
                  />
                );
              })}
          </div>
        </Card>

        <Card title="Geral">
          <div className="divide-y divide-surface-border">
            {ordered
              .filter((k) => !PRIORITY_ORDER.includes(k))
              .map((k) => {
                const meta = KNOWN_SETTINGS[k];
                const value = settings[k];
                const inferredType: "text" | "number" | "boolean" =
                  meta?.type && meta.type !== "select" ? meta.type : typeof value === "boolean" ? "boolean" : typeof value === "number" ? "number" : "text";
                return (
                  <SettingRow
                    key={k}
                    settingKey={k}
                    label={meta?.label ?? k}
                    description={meta?.description}
                    value={typeof value === "object" ? JSON.stringify(value) : value}
                    type={inferredType}
                    suffix={meta?.suffix}
                  />
                );
              })}
          </div>
        </Card>
      </main>
    </>
  );
}
