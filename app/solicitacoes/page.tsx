import Link from "next/link";
import Topbar from "@/components/topbar";
import Card from "@/components/card";
import Badge from "@/components/badge";
import DataTable from "@/components/data-table";
import { SearchInput, FilterButton, Pagination } from "@/components/ui-helpers";
import { getServiceRequests } from "@/lib/data";

export default async function SolicitacoesPage() {
  const requests = await getServiceRequests();

  return (
    <>
      <Topbar title="Solicitações" subtitle={`${requests.length} solicitações`} />
      <main className="p-6">
        <Card
          noPadding
          action={
            <div className="flex items-center gap-3">
              <SearchInput placeholder="Buscar solicitação..." />
              <FilterButton />
            </div>
          }
        >
          <DataTable
            columns={[
              {
                header: "#",
                render: (r: any) => (
                  <Link href={`/solicitacoes/${r.id}`} className="font-medium text-accent hover:underline">
                    {r.id.replace("req-", "#")}
                  </Link>
                ),
              },
              { header: "Cliente", render: (r: any) => <span className="text-ink-900">{r.client}</span> },
              { header: "Prestador", render: (r: any) => <span className="text-ink-900">{r.provider}</span> },
              { header: "Categoria", render: (r: any) => <span className="text-ink-500">{r.category}</span> },
              { header: "Status", render: (r: any) => <Badge status={r.status} /> },
              {
                header: "Data",
                render: (r: any) => <span className="text-ink-500">{new Date(r.createdAt).toLocaleDateString("pt-BR")}</span>,
              },
            ]}
            rows={requests}
          />
          <Pagination totalPages={3} totalLabel={`Mostrando 1 a ${requests.length} de ${requests.length} solicitações`} />
        </Card>
      </main>
    </>
  );
}