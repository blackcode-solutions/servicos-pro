import Topbar from "@/components/topbar";
import Card from "@/components/card";
import Badge from "@/components/badge";
import DataTable from "@/components/data-table";
import { SearchInput, FilterButton, Pagination } from "@/components/ui-helpers";
import { getServiceRequests } from "@/lib/data";

export default async function ServicosPage() {
  const requests = await getServiceRequests();

  return (
    <>
      <Topbar title="Serviços" subtitle={`${requests.length} serviços registrados`} />
      <main className="p-6">
        <Card
          noPadding
          action={
            <div className="flex items-center gap-3">
              <SearchInput placeholder="Buscar serviço..." />
              <FilterButton />
            </div>
          }
        >
          <DataTable
            columns={[
              { header: "Serviço", render: (r: any) => <span className="font-medium text-ink-900">{r.specialty}</span> },
              { header: "Prestador", render: (r: any) => <span className="text-ink-500">{r.provider}</span> },
              { header: "Cliente", render: (r: any) => <span className="text-ink-500">{r.client}</span> },
              { header: "Valor", render: (r: any) => <span className="text-ink-900">{r.agreedPrice ? `R$ ${r.agreedPrice}` : "—"}</span> },
              { header: "Status", render: (r: any) => <Badge status={r.status} /> },
            ]}
            rows={requests}
          />
          <Pagination totalPages={3} totalLabel={`Mostrando 1 a ${requests.length} de ${requests.length} serviços`} />
        </Card>
      </main>
    </>
  );
}