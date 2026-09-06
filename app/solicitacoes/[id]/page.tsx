import Card from "@/components/card";
import Topbar from "@/components/topbar";
import Badge from "@/components/badge";
import { Avatar } from "@/components/ui-helpers";
import { CheckCircle2, Circle, MapPin, XCircle } from "lucide-react";
import { getServiceRequestById, getRequestCancellationByRequestId } from "@/lib/data";
import { CANCELLED_BY_LABELS, FEE_STATUS_LABELS, cancellationReasonLabel } from "@/lib/cancellation-reasons";
import RequestStatusActions from "@/components/request-status-actions";

function fmtBRL(n: number) {
  return Number(n ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default async function SolicitacaoDetailPage({ params }: { params: { id: string } }) {
  const r = await getServiceRequestById(params.id);
  const cancellation =
    r.status === "cancelado_cliente" || r.status === "cancelado_prestador"
      ? await getRequestCancellationByRequestId(params.id)
      : null;

  return (
    <>
      <Topbar title={`Solicitação ${r.id.replace("req-", "#")}`} subtitle={`Solicitada em ${new Date(r.createdAt).toLocaleDateString("pt-BR")}`} />
      <main className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Serviço" action={<Badge status={r.status} />}>
            <p className="text-sm font-semibold text-ink-900">{r.specialty}</p>
            <p className="text-sm text-ink-700 mt-1">{r.description}</p>
            <dl className="grid grid-cols-2 gap-4 mt-4 text-sm">
              <div><dt className="text-ink-500">Categoria</dt><dd className="text-ink-900">{r.category}</dd></div>
              <div><dt className="text-ink-500">Data desejada</dt><dd className="text-ink-900">{r.desiredDate} ({r.desiredPeriod})</dd></div>
              <div><dt className="text-ink-500">Orçamento</dt><dd className="text-ink-900">R$ {r.budgetMin} – R$ {r.budgetMax}</dd></div>
              <div><dt className="text-ink-500">Valor combinado</dt><dd className="text-ink-900">{r.agreedPrice ? `R$ ${r.agreedPrice}` : "—"}</dd></div>
            </dl>
            <div className="flex items-center gap-2 mt-4 text-sm text-ink-500">
              <MapPin size={14} /> {r.address}
            </div>
          </Card>

          {cancellation ? (
            <Card
              title={
                <span className="flex items-center gap-2">
                  <XCircle size={16} className="text-bad" /> Motivo do cancelamento
                </span>
              }
            >
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-ink-500">Cancelado por</dt>
                  <dd className="text-ink-900">{CANCELLED_BY_LABELS[cancellation.cancelled_by] ?? cancellation.cancelled_by}</dd>
                </div>
                <div>
                  <dt className="text-ink-500">Data</dt>
                  <dd className="text-ink-900">{new Date(cancellation.created_at).toLocaleString("pt-BR")}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-ink-500">Motivo</dt>
                  <dd className="text-ink-900">{cancellationReasonLabel(cancellation.cancelled_by, cancellation.reason_code)}</dd>
                  {cancellation.reason_code === "outro" && cancellation.reason_text ? (
                    <dd className="text-ink-500 text-xs mt-1">"{cancellation.reason_text}"</dd>
                  ) : null}
                </div>
                <div>
                  <dt className="text-ink-500">Taxa de manutenção</dt>
                  <dd className="text-ink-900">
                    {fmtBRL(cancellation.fee_amount)} ({cancellation.fee_pct}%) —{" "}
                    <Badge status={cancellation.fee_status === "pago" ? "pago" : cancellation.fee_status === "pendente" ? "pendente" : undefined} tone={cancellation.fee_status === "dispensado" ? "neutral" : undefined}>
                      {FEE_STATUS_LABELS[cancellation.fee_status] ?? cancellation.fee_status}
                    </Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-500">Pagamento do serviço</dt>
                  <dd className="text-ink-900">
                    {cancellation.client_already_paid
                      ? cancellation.client_refunded
                        ? "Cliente havia pago — estornado"
                        : "Cliente havia pago — sem estorno"
                      : "Cliente não havia pago"}
                  </dd>
                </div>
              </dl>
            </Card>
          ) : null}

          {r.timeline.length > 0 && (
            <Card title="Status">
              <div className="space-y-4">
                {r.timeline.map((t: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    {t.done ? <CheckCircle2 size={16} className="text-good" /> : <Circle size={16} className="text-ink-300" />}
                    <span className={t.done ? "text-ink-900" : "text-ink-300"}>{t.label}</span>
                    {t.date && <span className="text-ink-300 text-xs ml-auto">{t.date}</span>}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card title="Cliente">
            <div className="flex items-center gap-3">
              <Avatar name={r.client} size={40} />
              <div>
                <p className="font-medium text-ink-900 text-sm">{r.client}</p>
                <p className="text-xs text-ink-500">{r.clientPhone}</p>
              </div>
            </div>
          </Card>
          <Card title="Prestador responsável">
            <div className="flex items-center gap-3">
              <Avatar name={r.provider} size={40} />
              <p className="font-medium text-ink-900 text-sm">{r.provider}</p>
            </div>
          </Card>
          <RequestStatusActions id={r.id} status={r.status} />
        </div>
      </main>
    </>
  );
}