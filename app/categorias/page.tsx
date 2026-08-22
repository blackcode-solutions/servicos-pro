import Topbar from "@/components/topbar";
import Card from "@/components/card";
import Badge from "@/components/badge";
import DeleteButton from "@/components/delete-button";
import { NewCategoryButton, EditCategoryButton } from "@/components/category-form-modal";
import { getCategoriesWithSpecialties } from "@/lib/data";
import { deleteCategoryAction } from "@/lib/actions";
import SpecialtyTree from "@/components/TreeviewSpecialites";

export default async function CategoriasPage() {
  const categories = await getCategoriesWithSpecialties();

  return (
    <>
      <Topbar title="Categorias" subtitle={`${categories.length} categorias`} />
      <main className="p-6 space-y-6">
        <Card
          title="Categorias"
          noPadding
          action={<NewCategoryButton />}
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-border text-left text-xs text-ink-400">
                <th className="px-5 py-3 font-medium">Categoria</th>
                <th className="px-5 py-3 font-medium">Descrição</th>
                <th className="px-5 py-3 font-medium">Prestadores</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium w-20">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {categories.map((c: any) => (
                <tr key={c.id}>
                  <td className="px-5 py-3 font-medium text-ink-900">{c.name}</td>
                  <td className="px-5 py-3 text-ink-500">{c.description}</td>
                  <td className="px-5 py-3 text-ink-500">{c.providerCount ?? c.specialties?.length ?? 0}</td>
                  <td className="px-5 py-3">
                    <Badge status={c.status} />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <EditCategoryButton category={c} />
                      <DeleteButton
                        action={deleteCategoryAction}
                        id={c.id}
                        confirmMessage={`Excluir a categoria "${c.name}"? Essa ação não pode ser desfeita.`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card title="Especialidades por categoria" noPadding>
          <SpecialtyTree categories={categories} />
        </Card>
      </main>
    </>
  );
}