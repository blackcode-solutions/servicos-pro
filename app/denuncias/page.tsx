import Link from "next/link";
import clsx from "clsx";
import Topbar from "@/components/topbar";
import Card from "@/components/card";
import Badge from "@/components/badge";
import DataTable from "@/components/data-table";
import ReportRowActions from "@/components/report-row-actions";
import { getReports, getComplaintStatusCounts } from "@/lib/data";

const TYPE_LABELS: Record<string, string> = {
  comportamento: "Comportamento",
  servico_nao_realizado: "Serviço não realizado",
  cobranca_indevida: "Cobrança indevida",
};

export default async function DenunciasPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const [allReports, counts] = await Promise.all([getReports(), getComplaintStatusCounts()]);
  const activeStatus = searchParams?.status;
  const rows = activeStatus ? allReports.filter((r: any) => r.status === activeStatus) : allReports;

  const tabs = [
    { label: "Todas", status: undefined, count: allReports.length },
    { label: "Em análise", status: "em_analise", count: counts.emAnalise },
    { label: "Resolvidas", status: "resolvida", count: counts.resolvida },
    { label: "Arquivadas/canceladas", status: "arquivada", count: counts.arquivada },
  ];

  return (
    <>
      <Topbar title="Denúncias" subtitle={`${allReports.length} denúncias registradas`} />
      <main className="p-6">
        <Card noPadding>
          <div className="flex items-center gap-1 border-b border-surface-border px-5 overflow-x-auto">
            {tabs.map((t) => (
              <Link
                key={t.label}
                href={t.status ? `/denuncias?status=${t.status}` : "/denuncias"}
                className={clsx(
                  "px-3 py-3 text-sm font-medium border-b-2 -mb-px whitespace-nowrap",
                  activeStatus === t.status
                    ? "border-accent text-accent"
                    : "border-transparent text-ink-500 hover:text-ink-700"
                )}
              >
                {t.label}
                <span className="ml-1 text-ink-300">({t.count})</span>
              </Link>
            ))}
          </div>

          <DataTable
            rows={rows as any[]}
            columns={[
              {
                header: "Tipo",
                render: (r: any) => (
                  <span className="font-medium">{TYPE_LABELS[r.type] ?? r.type}</span>
                ),
              },
              { header: "Denunciante", render: (r: any) => <span>{r.reporter ?? r.reporter_id ?? "—"}</span> },
              { header: "Denunciado", render: (r: any) => <span>{r.reported ?? r.reported_id ?? "—"}</span> },
              { header: "Status", render: (r: any) => <Badge status={r.status} /> },
              {
                header: "Descrição",
                render: (r: any) => (
                  <span className="text-ink-500 line-clamp-2 max-w-xs block">{r.description}</span>
                ),
              },
              {
                header: "Ações",
                render: (r: any) => <ReportRowActions report={r} />,
                className: "w-28",
              },
            ]}
          />
          {rows.length === 0 ? (
            <p className="text-sm text-ink-400 text-center py-8">Nenhuma denúncia encontrada para este filtro.</p>
          ) : null}
        </Card>
      </main>
    </>
  );
}
