import Link from "next/link";
import clsx from "clsx";
import Topbar from "@/components/topbar";
import Card from "@/components/card";
import Badge from "@/components/badge";
import DataTable from "@/components/data-table";
import DeleteButton from "@/components/delete-button";
import { NewUserButton, EditUserButton } from "@/components/user-form-modal";
import { Avatar, SearchInput, Pagination, Stars } from "@/components/ui-helpers";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { getProviders, getCategories, getProviderVerificationCounts } from "@/lib/data";
import { deleteUserAction } from "@/lib/actions";

// Dashboard admin: os dados mudam a qualquer momento (novo cadastro, aprovação
// de documento, etc.) e precisam sempre refletir o estado atual do banco —
// nunca servir uma versão em cache da página, principalmente em produção.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function PrestadoresPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const [allProviders, categories, counts] = await Promise.all([
    getProviders(),
    getCategories(),
    getProviderVerificationCounts(),
  ]);
  console.log({allProviders})
  const activeStatus = searchParams?.status; // undefined | 'pendente' | 'verificado' | 'rejeitado'
  const providers = activeStatus
    ? allProviders.filter((p: any) => p.verification_status === activeStatus)
    : allProviders;

  const tabs = [
    { label: "Todos", status: undefined, count: allProviders.length },
    { label: "Pendentes", status: "pendente", count: counts.pendente },
    { label: "Verificados", status: "verificado", count: counts.verificado },
    { label: "Rejeitados", status: "rejeitado", count: counts.rejeitado },
  ];

  return (
    <>
      <Topbar title="Prestadores" subtitle={`${providers.length} prestadores ${activeStatus ? `(${activeStatus})` : "cadastrados"}`} />
      <main className="p-6">
        <Card
          noPadding
          action={
            <div className="flex items-center gap-3">
              <SearchInput placeholder="Buscar prestador..." />
              <NewUserButton categories={categories as any} defaultRole="prestador" label="Novo prestador" />
            </div>
          }
        >
          <div className="flex items-center gap-1 border-b border-surface-border px-5 overflow-x-auto">
            {tabs.map((t) => (
              <Link
                key={t.label}
                href={t.status ? `/prestadores?status=${t.status}` : "/prestadores"}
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
            columns={[
              {
                header: "Prestador",
                render: (p: any) => (
                  <Link href={`/prestadores/${p.id}`} className="flex items-center gap-3 hover:underline">
                    <Avatar name={p.full_name} size={32} />
                    <span className="font-medium text-ink-900">{p.full_name}</span>
                  </Link>
                ),
              },
              { header: "Categoria", render: (p: any) => <span className="text-ink-500">{p.category}</span> },
              { header: "Avaliação", render: (p: any) => <Stars value={p.rating_avg ?? 0} /> },
              { header: "Status", render: (p: any) => <Badge status={p.status} /> },
              {
                header: "Verificado",
                render: (p: any) => (
                  <Link href={`/prestadores/${p.id}?tab=documentos`} className="flex items-center gap-1.5 hover:underline">
                    {p.verification_status === "verificado" ? (
                      <>
                        <CheckCircle2 size={16} className="text-good" />
                        <span className="text-xs text-ink-500">Verificado</span>
                      </>
                    ) : p.verification_status === "rejeitado" ? (
                      <>
                        <XCircle size={16} className="text-bad" />
                        <span className="text-xs text-ink-500">Rejeitado</span>
                      </>
                    ) : (
                      <>
                        <Clock size={16} className="text-warn" />
                        <span className="text-xs text-ink-500">Pendente</span>
                      </>
                    )}
                  </Link>
                ),
              },
              {
                header: "Ações",
                render: (p: any) => (
                  <div className="flex items-center gap-3">
                    <EditUserButton user={p} categories={categories as any} defaultRole="prestador" />
                    <DeleteButton
                      action={deleteUserAction}
                      id={p.id}
                      confirmMessage={`Excluir o prestador "${p.full_name}"? Essa ação não pode ser desfeita.`}
                    />
                  </div>
                ),
                className: "w-24",
              },
            ]}
            rows={providers}
          />
          <Pagination totalPages={3} totalLabel={`Mostrando 1 a ${providers.length} de ${providers.length} prestadores`} />
        </Card>
      </main>
    </>
  );
}
