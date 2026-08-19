import Topbar from "@/components/topbar";
import Card from "@/components/card";
import StatCard from "@/components/stat-card";
import { RequestsLineChart, CategoryDonutChart, LegendList } from "@/components/charts";
import { Stars } from "@/components/ui-helpers";
import { Users, Wrench, ClipboardList, CheckSquare } from "lucide-react";
import {
  getDashboardStats,
  getWeeklyRequests,
  getRevenueByCategory,
  getServiceRequests,
  getProviders,
} from "@/lib/data";

export default async function DashboardPage() {
  const [stats, weekly, revenue, requests, providers] = await Promise.all([
    getDashboardStats(),
    getWeeklyRequests(),
    getRevenueByCategory(),
    getServiceRequests(),
    getProviders(),
  ]);

  const topProviders = [...providers].sort((a, b) => b.rating_avg - a.rating_avg).slice(0, 3);
  const recentActivity = requests.slice(0, 3);

  return (
    <>
      <Topbar title="Dashboard" subtitle="Visão geral da plataforma" />
      <main className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Usuários" value={stats.usuarios.value} delta={stats.usuarios.delta} icon={Users} sublabel="Total de usuários" />
          <StatCard label="Prestadores" value={stats.prestadores.value} delta={stats.prestadores.delta} icon={Wrench} sublabel="Total de prestadores" />
          <StatCard label="Solicitações" value={stats.solicitacoes.value} delta={stats.solicitacoes.delta} icon={ClipboardList} sublabel="Total de solicitações" />
          <StatCard label="Serviços concluídos" value={stats.servicosConcluidos.value} delta={stats.servicosConcluidos.delta} icon={CheckSquare} sublabel="Total de serviços" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card title="Solicitações nos últimos 7 dias">
            <RequestsLineChart data={weekly} />
          </Card>
          <Card title="Solicitações por categoria">
            <CategoryDonutChart data={revenue} />
            <LegendList data={revenue} />
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card title="Atividades recentes">
            <div className="space-y-4">
              {recentActivity.map((r: any) => (
                <div key={r.id} className="flex items-center justify-between text-sm">
                  <p className="text-ink-700">
                    <span className="font-medium text-ink-900">{r.provider}</span>{" "}
                    {r.status === "concluido" ? "concluiu um serviço" : "atualizou uma solicitação"}
                  </p>
                  <span className="text-ink-300 text-xs whitespace-nowrap">
                    {new Date(r.createdAt).toLocaleDateString("pt-BR")}
                  </span>
                </div>
              ))}
            </div>
          </Card>
          <Card title="Top prestadores">
            <div className="space-y-4">
              {topProviders.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-sm">
                  <p className="font-medium text-ink-900">{p.full_name}</p>
                  <Stars value={p.rating_avg} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}