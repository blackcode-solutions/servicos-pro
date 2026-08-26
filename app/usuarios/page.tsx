import Topbar from "@/components/topbar";
import Card from "@/components/card";
import Badge from "@/components/badge";
import DataTable from "@/components/data-table";
import DeleteButton from "@/components/delete-button";
import { NewUserButton, EditUserButton } from "@/components/user-form-modal";
import { Avatar, SearchInput, FilterButton, Pagination } from "@/components/ui-helpers";
import { getClients, getCategories } from "@/lib/data";
import { deleteUserAction } from "@/lib/actions";

export default async function UsuariosPage() {
  const [clients, categories] = await Promise.all([getClients(), getCategories()]);
  return (
    <>
      <Topbar title="Usuários" subtitle={`${clients.length} usuários cadastrados`} />
      <main className="p-6">
        <Card
          noPadding
          action={
            <div className="flex items-center gap-3">
              <SearchInput placeholder="Buscar usuário..." />
              <FilterButton />
              <NewUserButton categories={categories as any} defaultRole="cliente" label="Novo cadastro" />
            </div>
          }
        >
          <DataTable
            columns={[
              {
                header: "Usuário",
                render: (c: any) => (
                  <div className="flex items-center gap-3">
                    <Avatar name={c.full_name}  avatar_url={c.avatar_url}  size={32} />
                    <span className="font-medium text-ink-900">{c.full_name}</span>
                  </div>
                ),
              },
              { header: "E-mail", render: (c: any) => <span className="text-ink-500">{c.email}</span> },
              { header: "Telefone", render: (c: any) => <span className="text-ink-500">{c.phone}</span> },
              { header: "Status", render: (c: any) => <Badge status={c.status} /> },
              {
                header: "Data de cadastro",
                render: (c: any) => (
                  <span className="text-ink-500">{new Date(c.created_at).toLocaleDateString("pt-BR")}</span>
                ),
              },
              {
                header: "Ações",
                render: (c: any) => (
                  <div className="flex items-center gap-3">
                    <EditUserButton user={c} categories={categories as any} defaultRole="cliente" />
                    <DeleteButton
                      action={deleteUserAction}
                      id={c.id}
                      confirmMessage={`Excluir o usuário "${c.full_name}"? Essa ação não pode ser desfeita.`}
                    />
                  </div>
                ),
                className: "w-24",
              },
            ]}
            rows={clients}
          />
          <Pagination totalPages={3} totalLabel={`Mostrando 1 a ${clients.length} de ${clients.length} usuários`} />
        </Card>
      </main>
    </>
  );
}
