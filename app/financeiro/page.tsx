import Topbar from "@/components/topbar";
import Card from "@/components/card";
import StatCard from "@/components/stat-card";
import Badge from "@/components/badge";
import { Wallet, Percent, CreditCard, XCircle } from "lucide-react";
import { getFinanceStats, getTransactions } from "@/lib/data";
import DataTable from "@/components/data-table";
export default async function Page() {
  const [s, rows] = await Promise.all([getFinanceStats(), getTransactions()]);
  return (
    <>
      <Topbar title="Financeiro" subtitle="Visão financeira da plataforma" />
      <main className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Faturamento bruto"
            value={s.faturamentoBruto.value}
            delta={s.faturamentoBruto.delta}
            icon={Wallet}
          />
          <StatCard
            label="Comissões"
            value={s.comissoes.value}
            delta={s.comissoes.delta}
            icon={Percent}
          />
          <StatCard
            label="Pagamentos"
            value={s.pagamentos.value}
            delta={s.pagamentos.delta}
            icon={CreditCard}
          />
          <StatCard
            label="Cancelamentos"
            value={s.cancelamentos.value}
            delta={s.cancelamentos.delta}
            icon={XCircle}
          />
        </div>
        <Card title="Últimas transações" noPadding>
          <DataTable
            rows={rows as any[]}
            columns={[
              {
                header: "Prestador",
                render: (r: any) => (
                  <span>{r.provider_name ?? "—"}</span>
                ),
              },
              {
                header: "Cliente",
                render: (r: any) => (
                  <span>{r.client_name ?? "—"}</span>
                ),
              },
              {
                header: "Valor",
                render: (r: any) => (
                  <span>R$ {Number(r.amount || 0).toFixed(2)}</span>
                ),
              },
              {
                header: "Status",
                render: (r: any) => <Badge status={r.status} />,
              },
            ]}
          />
        </Card>
      </main>
    </>
  );
}
