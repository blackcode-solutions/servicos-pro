import Link from "next/link";
import Topbar from "@/components/topbar";
import Card from "@/components/card";
import Badge from "@/components/badge";
import DataTable from "@/components/data-table";
import { SearchInput, FilterButton, Pagination } from "@/components/ui-helpers";
import { getRequestCancellations } from "@/lib/data";
import { CANCELLED_BY_LABELS, FEE_STATUS_LABELS, cancellationReasonLabel } from "@/lib/cancellation-reasons";

function fmtBRL(n: number) {
  return Number(n ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default async function CancelamentosPage() {
  const cancellations = await getRequestCancellations();

  return (
    <>
      <Topbar
        title="Cancelamentos"
        subtitle={`${cancellations.length} cancelamentos com taxa de manutenção`}
      />
      <main className="p-6">
        <Card
          noPadding
          action={
            <div className="flex items-center gap-3">
              <SearchInput placeholder="Buscar por cliente ou prestador..." />
              <FilterButton />
            </div>
          }
        >
          <DataTable
            columns={[
              {
                header: "Solicitação",
                render: (c: any) => (
                  <Link href={`/solicitacoes/${c.requestId}`} className="font-medium text-accent hover:underline">
                    {String(c.requestId).replace("req-", "#")}
                  </Link>
                ),
              },
              {
                header: "Cancelado por",
                render: (c: any) => (
                  <div>
                    <Badge tone={c.cancelled_by === "cliente" ? "warn" : "accent"}>
                      {CANCELLED_BY_LABELS[c.cancelled_by] ?? c.cancelled_by}
                    </Badge>
                    <p className="text-xs text-ink-500 mt-1">{c.cancelled_by === "cliente" ? c.client : c.provider}</p>
                  </div>
                ),
              },
              {
                header: "Motivo",
                render: (c: any) => (
                  <div className="max-w-xs">
                    <p className="text-ink-900">{cancellationReasonLabel(c.cancelled_by, c.reason_code)}</p>
                    {c.reason_code === "outro" && c.reason_text ? (
                      <p className="text-xs text-ink-500 mt-0.5">{c.reason_text}</p>
                    ) : null}
                  </div>
                ),
              },
              {
                header: "Valor do serviço",
                render: (c: any) => <span className="text-ink-900">{fmtBRL(c.service_amount)}</span>,
              },
              {
                header: "Taxa",
                render: (c: any) => (
                  <div>
                    <p className="text-ink-900">
                      {fmtBRL(c.fee_amount)} <span className="text-ink-400 text-xs">({c.fee_pct}%)</span>
                    </p>
                    <Badge status={c.fee_status === "pago" ? "pago" : c.fee_status === "pendente" ? "pendente" : undefined} tone={c.fee_status === "dispensado" ? "neutral" : undefined}>
                      {FEE_STATUS_LABELS[c.fee_status] ?? c.fee_status}
                    </Badge>
                  </div>
                ),
              },
              {
                header: "Pagamento do serviço",
                render: (c: any) =>
                  c.client_already_paid ? (
                    <Badge tone={c.client_refunded ? "warn" : "bad"}>
                      {c.client_refunded ? "Pago (estornado)" : "Pago (sem estorno)"}
                    </Badge>
                  ) : (
                    <Badge tone="neutral">Não pago</Badge>
                  ),
              },
              {
                header: "Data",
                render: (c: any) => (
                  <span className="text-ink-500">{new Date(c.created_at).toLocaleDateString("pt-BR")}</span>
                ),
              },
            ]}
            rows={cancellations.map((c: any) => ({ ...c, id: c.id }))}
          />
          <Pagination
            totalPages={1}
            totalLabel={`Mostrando ${cancellations.length} de ${cancellations.length} cancelamentos`}
          />
        </Card>
      </main>
    </>
  );
}
