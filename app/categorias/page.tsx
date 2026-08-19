import Topbar from "@/components/topbar";
import Card from "@/components/card";
import Badge from "@/components/badge";
import DataTable from "@/components/data-table";
import DeleteButton from "@/components/delete-button";
import { NewCategoryButton, EditCategoryButton } from "@/components/category-form-modal";
import { getCategories } from "@/lib/data";
import { deleteCategoryAction } from "@/lib/actions";

export default async function CategoriasPage() {
  const categories = await getCategories();

  return (
    <>
      <Topbar title="Categorias" subtitle={`${categories.length} categorias`} />
      <main className="p-6">
        <Card
          title="Categorias"
          noPadding
          action={<NewCategoryButton />}
        >
          <DataTable
            columns={[
              { header: "Categoria", render: (c: any) => <span className="font-medium text-ink-900">{c.name}</span> },
              { header: "Descrição", render: (c: any) => <span className="text-ink-500">{c.description}</span> },
              { header: "Prestadores", render: (c: any) => <span className="text-ink-500">{c.providerCount}</span> },
              { header: "Status", render: (c: any) => <Badge status={c.status} /> },
              {
                header: "Ações",
                render: (c: any) => (
                  <div className="flex items-center gap-3">
                    <EditCategoryButton category={c} />
                    <DeleteButton
                      action={deleteCategoryAction}
                      id={c.id}
                      confirmMessage={`Excluir a categoria "${c.name}"? Essa ação não pode ser desfeita.`}
                    />
                  </div>
                ),
                className: "w-20",
              },
            ]}
            rows={categories}
          />
        </Card>
      </main>
    </>
  );
}
