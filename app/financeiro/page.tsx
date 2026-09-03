import Topbar from "@/components/topbar";
import Card from "@/components/card";
import StatCard from "@/components/stat-card";
import Badge from "@/components/badge";
import CommissionForm from "@/components/commission-form";
import { Wallet, Percent, CreditCard, XCircle } from "lucide-react";
import { getFinanceStats, getTransactions, getWithdrawals, getPlatformSettings } from "@/lib/data";
import DataTable from "@/components/data-table";

const billingLabel: Record<string, string> = {
  PIX: "Pix",
  CREDIT_CARD: "Cartão",
};

export default async function Page() {
  const [s, rows, withdrawals, settings] = await Promise.all([
    getFinanceStats(),
    getTransactions(),
    getWithdrawals(),
    getPlatformSettings(),
  ]);

  const commissionPct = Number((settings as any)?.platform_commission_pct ?? 15);

  return (
    <>
      <Topbar title="Financeiro" subtitle="Visão financeira da plataforma" />
      <main className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Faturamento bruto"
            value={s.faturamentoBruto.value}
            delta={(s.faturamentoBruto as any).delta}
            icon={Wallet}
            sublabel="Cobranças pagas (gross_amount)"
          />
          <StatCard
            label="Comissões"
            value={s.comissoes.value}
            delta={(s.comissoes as any).delta}
            icon={Percent}
            sublabel="Retido pela plataforma"
          />
          <StatCard
            label="Repassado a prestadores"
            value={s.pagamentos.value}
            delta={(s.pagamentos as any).delta}
            icon={CreditCard}
            sublabel="Valor líquido do split"
          />
          <StatCard
            label="Cancelamentos/estornos"
            value={s.cancelamentos.value}
            delta={(s.cancelamentos as any).delta}
            icon={XCircle}
          />
        </div>

        <Card title="Comissão da plataforma">
          <CommissionForm currentValue={commissionPct} />
        </Card>

        <Card title="Últimas transações (cobranças reais)" noPadding>
          <DataTable
            rows={rows as any[]}
            columns={[
              {
                header: "Prestador",
                render: (r: any) => <span>{r.provider_name ?? "—"}</span>,
              },
              {
                header: "Cliente",
                render: (r: any) => <span>{r.client_name ?? "—"}</span>,
              },
              {
                header: "Valor bruto",
                render: (r: any) => <span>R$ {Number(r.gross_amount ?? r.amount ?? 0).toFixed(2)}</span>,
              },
              {
                header: "Comissão",
                render: (r: any) => (
                  <span className="text-ink-500">
                    R$ {Number(r.platform_fee_amount ?? 0).toFixed(2)}
                  </span>
                ),
              },
              {
                header: "Líquido prestador",
                render: (r: any) => <span>R$ {Number(r.provider_net_amount ?? 0).toFixed(2)}</span>,
              },
              {
                header: "Método",
                render: (r: any) => <span>{billingLabel[r.billing_type] ?? r.billing_type ?? "—"}</span>,
              },
              {
                header: "Status",
                render: (r: any) => <Badge status={r.status} />,
              },
            ]}
          />
        </Card>

        <Card title="Saques dos prestadores" noPadding>
          {withdrawals.length ? (
            <DataTable
              rows={withdrawals as any[]}
              columns={[
                {
                  header: "Prestador",
                  render: (r: any) => <span>{r.provider_name ?? "—"}</span>,
                },
                {
                  header: "Valor",
                  render: (r: any) => <span>R$ {Number(r.amount || 0).toFixed(2)}</span>,
                },
                {
                  header: "Status",
                  render: (r: any) => <Badge status={r.status} />,
                },
                {
                  header: "Solicitado em",
                  render: (r: any) => (
                    <span>{r.requested_at ? new Date(r.requested_at).toLocaleString("pt-BR") : "—"}</span>
                  ),
                },
                {
                  header: "Processado em",
                  render: (r: any) => (
                    <span>{r.processed_at ? new Date(r.processed_at).toLocaleString("pt-BR") : "—"}</span>
                  ),
                },
              ]}
            />
          ) : (
            <p className="p-5 text-sm text-ink-400">Nenhum saque registrado ainda.</p>
          )}
        </Card>
      </main>
    </>
  );
}
