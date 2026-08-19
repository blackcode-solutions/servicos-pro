import Link from "next/link";
import Topbar from "@/components/topbar";
import Card from "@/components/card";
import Badge from "@/components/badge";
import DataTable from "@/components/data-table";
import DeleteButton from "@/components/delete-button";
import { NewUserButton, EditUserButton } from "@/components/user-form-modal";
import { Avatar, SearchInput, FilterButton, Pagination, Stars } from "@/components/ui-helpers";
import { CheckCircle2, Clock } from "lucide-react";
import { getProviders, getCategories } from "@/lib/data";
import { deleteUserAction } from "@/lib/actions";

export default async function PrestadoresPage() {
  const [providers, categories] = await Promise.all([getProviders(), getCategories()]);

  return (
    <>
      <Topbar title="Prestadores" subtitle={`${providers.length} prestadores cadastrados`} />
      <main className="p-6">
        <Card
          noPadding
          action={
            <div className="flex items-center gap-3">
              <SearchInput placeholder="Buscar prestador..." />
              <FilterButton />
              <NewUserButton categories={categories as any} defaultRole="prestador" label="Novo prestador" />
            </div>
          }
        >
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
                render: (p: any) =>
                  p.verification_status === "verificado" ? (
                    <CheckCircle2 size={16} className="text-good" />
                  ) : (
                    <Clock size={16} className="text-warn" />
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
