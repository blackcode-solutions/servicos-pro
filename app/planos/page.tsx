import Topbar from "@/components/topbar";
import Card from "@/components/card";
import Badge from "@/components/badge";
import DataTable from "@/components/data-table";
import DeleteButton from "@/components/delete-button";
import { NewPlanButton, EditPlanButton } from "@/components/plan-form-modal";
import { getPlans } from "@/lib/data";
import { deletePlanAction } from "@/lib/actions";

export default async function PlanosPage() {
  const plans = await getPlans();

  return (
    <>
      <Topbar title="Planos e comissões" subtitle={`${plans.length} planos cadastrados`} />
      <main className="p-6">
        <Card noPadding action={<NewPlanButton />}>
          <DataTable
            rows={plans as any[]}
            columns={[
              { header: "Plano", render: (r: any) => <span className="font-medium text-ink-900">{r.name}</span> },
              { header: "Cobrança", render: (r: any) => <span className="text-ink-500 capitalize">{r.billing}</span> },
              {
                header: "Preço",
                render: (r: any) => <span>{Number(r.price).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>,
              },
              {
                header: "Comissão",
                render: (r: any) => <span className="font-medium">{r.commissionPct ?? r.commission_pct}%</span>,
              },
              {
                header: "Limite/mês",
                render: (r: any) => <span className="text-ink-500">{(r.maxRequests ?? r.max_requests) ?? "Ilimitado"}</span>,
              },
              {
                header: "Prioridade",
                render: (r: any) => <span className="text-ink-500">{r.priorityLevel ?? r.priority_level ?? 0}</span>,
              },
              {
                header: "Status",
                render: (r: any) => <Badge status={r.status ?? (r.is_active ? "ativo" : "inativo")} />,
              },
              {
                header: "Ações",
                render: (r: any) => (
                  <div className="flex items-center gap-3">
                    <EditPlanButton plan={r} />
                    <DeleteButton
                      action={deletePlanAction}
                      id={r.id}
                      confirmMessage={`Excluir o plano "${r.name}"? Prestadores vinculados a ele podem ser afetados.`}
                    />
                  </div>
                ),
                className: "w-24",
              },
            ]}
          />
        </Card>
      </main>
    </>
  );
}
