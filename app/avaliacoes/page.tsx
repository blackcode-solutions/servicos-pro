import Topbar from "@/components/topbar";
import Card from "@/components/card";
import { Stars, SearchInput, FilterButton, Pagination, Tabs } from "@/components/ui-helpers";
import { getReviews } from "@/lib/data";

export default async function AvaliacoesPage() {
  const reviews = await getReviews();
  const pendentes = reviews.filter((r: any) => r.status === "pendente").length;

  return (
    <>
      <Topbar title="Avaliações" subtitle={`${reviews.length} avaliações registradas`} />
      <main className="p-6">
        <Card
          noPadding
          action={
            <div className="flex items-center gap-3">
              <SearchInput placeholder="Buscar avaliação..." />
              <FilterButton />
            </div>
          }
        >
          <Tabs
            tabs={[{ label: "Todas", count: reviews.length }, { label: "Pendentes", count: pendentes }, { label: "Respondidas", count: reviews.length - pendentes }]}
            active={0}
          />
          <div className="divide-y divide-surface-border">
            {reviews.map((r: any) => (
              <div key={r.id} className="px-5 py-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm">
                    <span className="font-medium text-ink-900">{r.reviewer}</span>{" "}
                    <span className="text-ink-500">avaliou</span>{" "}
                    <span className="font-medium text-ink-900">{r.reviewee}</span>
                  </p>
                  <span className="text-xs text-ink-300">{new Date(r.createdAt).toLocaleDateString("pt-BR")}</span>
                </div>
                <div className="mt-1">
                  <Stars value={r.overallRating} />
                </div>
                <p className="text-sm text-ink-700 mt-1">{r.comment}</p>
              </div>
            ))}
          </div>
          <Pagination totalPages={313} totalLabel={`Mostrando 1 a ${reviews.length} de ${reviews.length} avaliações`} />
        </Card>
      </main>
    </>
  );
}