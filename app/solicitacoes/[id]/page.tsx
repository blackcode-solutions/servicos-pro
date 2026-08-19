import Card from "@/components/card";
import Topbar from "@/components/topbar";
import Badge from "@/components/badge";
import { Avatar } from "@/components/ui-helpers";
import { CheckCircle2, Circle, MapPin } from "lucide-react";
import { getServiceRequestById } from "@/lib/data";
import RequestStatusActions from "@/components/request-status-actions";

export default async function SolicitacaoDetailPage({ params }: { params: { id: string } }) {
  const r = await getServiceRequestById(params.id);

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