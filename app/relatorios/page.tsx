import Topbar from "@/components/topbar";
import Card from "@/components/card";
import StatCard from "@/components/stat-card";
import Badge from "@/components/badge";
import { Stars } from "@/components/ui-helpers";
import { RequestsLineChart, CategoryDonutChart, LegendList } from "@/components/charts";
import {
  Users,
  Wrench,
  ClipboardList,
  CheckSquare,
  Percent,
  TrendingUp,
  Wallet,
  Star,
  MapPin,
} from "lucide-react";
import {
  getReportStats,
  getWeeklyRequests,
  getNewUsersTrend,
  getRevenueByCategory,
  getRequestsStatusBreakdown,
  getTopProviders,
  getUsersByCity,
} from "@/lib/data";

export default async function RelatoriosPage() {
  const [stats, weeklyRequests, newUsers, revenueByCategory, statusBreakdown, topProviders, usersByCity] =
    await Promise.all([
      getReportStats(),
      getWeeklyRequests(),
      getNewUsersTrend(),
      getRevenueByCategory(),
      getRequestsStatusBreakdown(),
      getTopProviders(5),
      getUsersByCity(6),
    ]);

  const items: [string, { value: string | number }, any][] = [
    ["Usuários", stats.usuarios, Users],
    ["Prestadores", stats.prestadores, Wrench],
    ["Solicitações", stats.solicitacoes, ClipboardList],
    ["Concluídos", stats.servicosConcluidos, CheckSquare],
    ["Aceitação", stats.taxaAceitacao, Percent],
    ["Conclusão", stats.taxaConclusao, TrendingUp],
    ["Ticket médio", stats.ticketMedio, Wallet],
    ["Avaliação média", stats.avaliacaoMedia, Star],
  ];

  const totalStatus = statusBreakdown.reduce((s: number, r: any) => s + r.count, 0) || 1;
  const maxCity = Math.max(1, ...usersByCity.map((c: any) => c.value));

  return (
    <>
      <Topbar title="Relatórios" subtitle="Indicadores gerais e detalhamentos da plataforma" />
      <main className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {items.map(([label, v, Icon]) => (
            <StatCard key={label} label={label} value={v.value} icon={Icon} />
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card title="Novas solicitações — últimos 7 dias">
            <RequestsLineChart data={weeklyRequests} />
          </Card>
          <Card title="Novos usuários — últimos 7 dias">
            <RequestsLineChart data={newUsers} />
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card title="Receita por categoria">
            <CategoryDonutChart data={revenueByCategory} />
            <LegendList data={revenueByCategory} />
          </Card>

          <Card title="Solicitações por status">
            <div className="space-y-3">
              {statusBreakdown.map((s: any) => (
                <div key={s.status} className="flex items-center gap-3">
                  <Badge status={s.status} />
                  <div className="flex-1 h-2 rounded-full bg-surface overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full"
                      style={{ width: `${Math.round((s.count / totalStatus) * 100)}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-ink-900 w-10 text-right">{s.count}</span>
                </div>
              ))}
              {statusBreakdown.length === 0 ? (
                <p className="text-sm text-ink-400 text-center py-4">Sem dados de solicitações ainda.</p>
              ) : null}
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card title="Top 5 prestadores" noPadding>
            <div className="divide-y divide-surface-border">
              {topProviders.map((p: any, i: number) => (
                <div key={p.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-ink-300 w-4">{i + 1}º</span>
                    <div>
                      <p className="text-sm font-medium text-ink-900">{p.full_name}</p>
                      <p className="text-xs text-ink-500">{p.category}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-ink-500">{p.completed_services_count ?? 0} concluídos</span>
                    <Stars value={p.rating_avg ?? 0} />
                  </div>
                </div>
              ))}
              {topProviders.length === 0 ? (
                <p className="text-sm text-ink-400 text-center py-6">Sem prestadores cadastrados ainda.</p>
              ) : null}
            </div>
          </Card>

          <Card title="Usuários por cidade">
            <div className="space-y-3">
              {usersByCity.map((c: any) => (
                <div key={c.name} className="flex items-center gap-3">
                  <MapPin size={14} className="text-ink-300 shrink-0" />
                  <span className="text-sm text-ink-700 w-28 truncate">{c.name}</span>
                  <div className="flex-1 h-2 rounded-full bg-surface overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full"
                      style={{ width: `${Math.round((c.value / maxCity) * 100)}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-ink-900 w-8 text-right">{c.value}</span>
                </div>
              ))}
              {usersByCity.length === 0 ? (
                <p className="text-sm text-ink-400 text-center py-4">Sem dados de localização ainda.</p>
              ) : null}
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}
