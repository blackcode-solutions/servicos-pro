import Topbar from "@/components/topbar";
import Card from "@/components/card";
import Badge from "@/components/badge";
import { Avatar, Stars, Tabs } from "@/components/ui-helpers";
import { getProviderById } from "@/lib/data";

export default async function ProviderDetailPage({ params }: { params: { id: string } }) {
  const p = await getProviderById(params.id);

  return (
    <>
      <Topbar title="Detalhes do prestador" subtitle={p.full_name} />
      <main className="p-6 space-y-6">
        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar name={p.full_name} size={56} />
              <div>
                <p className="text-lg font-bold text-ink-900">{p.full_name}</p>
                <p className="text-sm text-ink-500">{p.headline}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Stars value={p.rating_avg} />
                  <span className="text-xs text-ink-300">({p.rating_count} avaliações)</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge status={p.status} />
              <Badge status={p.verification_status} />
            </div>
          </div>
        </Card>

        <Card noPadding>
          <Tabs tabs={[{ label: "Perfil" }, { label: "Documentos" }, { label: "Serviços" }, { label: "Avaliações" }, { label: "Histórico" }]} active={0} />
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <p className="text-sm font-semibold text-ink-900 mb-3">Dados pessoais</p>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-ink-500">Nome completo</dt><dd className="text-ink-900">{p.full_name}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-500">E-mail</dt><dd className="text-ink-900">{p.email}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-500">Telefone</dt><dd className="text-ink-900">{p.phone}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-500">Localização</dt><dd className="text-ink-900">{p.city} - {p.state}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-500">Data de cadastro</dt><dd className="text-ink-900">{new Date(p.created_at).toLocaleDateString("pt-BR")}</dd></div>
              </dl>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink-900 mb-3">Informações profissionais</p>
              <dl className="space-y-2 text-sm mb-4">
                <div className="flex justify-between"><dt className="text-ink-500">Categoria</dt><dd className="text-ink-900">{p.category}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-500">Anos de experiência</dt><dd className="text-ink-900">{p.years_experience}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-500">Emite nota fiscal</dt><dd className="text-ink-900">{p.emits_invoice ? "Sim" : "Não"}</dd></div>
              </dl>
              <p className="text-sm font-semibold text-ink-900 mb-2">Especialidades</p>
              <ul className="text-sm text-ink-700 space-y-1 list-disc list-inside">
                {p.specialties.map((s: any) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div className="sm:col-span-2">
              <p className="text-sm font-semibold text-ink-900 mb-2">Descrição</p>
              <p className="text-sm text-ink-700">{p.description}</p>
            </div>
          </div>
        </Card>
      </main>
    </>
  );
}