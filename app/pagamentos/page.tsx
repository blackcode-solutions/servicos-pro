import Topbar from "@/components/topbar";
import Card from "@/components/card";
import Badge from "@/components/badge";
import DataTable from "@/components/data-table";
import { getTransactions } from "@/lib/data";

const billingLabel: Record<string, string> = {
  PIX: "Pix",
  CREDIT_CARD: "Cartão",
};

export default async function Page() {
  const rows = await getTransactions();
  return (
    <>
      <Topbar title="Pagamentos" subtitle={`${rows.length} transações`} />
      <main className="p-6">
        <Card noPadding>
          <DataTable
            rows={rows as any[]}
            columns={[
              { header: "ID", render: (r: any) => <span className="font-mono text-xs">{r.id}</span> },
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
                  <span className="text-ink-500">R$ {Number(r.platform_fee_amount ?? 0).toFixed(2)}</span>
                ),
              },
              {
                header: "Líquido",
                render: (r: any) => <span>R$ {Number(r.provider_net_amount ?? 0).toFixed(2)}</span>,
              },
              {
                header: "Método",
                render: (r: any) => <span>{billingLabel[r.billing_type] ?? r.billing_type ?? "—"}</span>,
              },
              { header: "Status", render: (r: any) => <Badge status={r.status} /> },
              {
                header: "Data",
                render: (r: any) => (
                  <span>{r.createdAt ? new Date(r.createdAt).toLocaleString("pt-BR") : "—"}</span>
                ),
              },
            ]}
          />
        </Card>
      </main>
    </>
  );
}
