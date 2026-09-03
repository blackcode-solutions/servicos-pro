import Link from "next/link";
import clsx from "clsx";
import Topbar from "@/components/topbar";
import Card from "@/components/card";
import Badge from "@/components/badge";
import { Avatar, Stars } from "@/components/ui-helpers";
import { FileText, ExternalLink } from "lucide-react";
import { getProviderById } from "@/lib/data";
import ProviderVerificationActions from "@/components/provider-verification-actions";
import ProviderDocumentActions from "@/components/provider-document-actions";

// Mesma razão do /prestadores: nunca servir versão em cache — aqui é ainda
// mais crítico pois as URLs assinadas dos documentos expiram em 10 minutos.
export const dynamic = "force-dynamic";
export const revalidate = 0;

const DOC_TYPE_LABELS: Record<string, string> = {
  rg_cnh: "RG ou CNH",
  cpf: "CPF",
  comprovante_endereco: "Comprovante de endereço",
  certificado: "Certificado",
  antecedentes: "Antecedentes criminais",
};

export default async function ProviderDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { tab?: string };
}) {
  const p = await getProviderById(params.id);
  const documents: any[] = p.documents ?? [];
  const activeTab: string = searchParams?.tab === "documentos" ? "documentos" : "perfil";

  const tabs = [
    { key: "perfil", label: "Perfil" },
    { key: "documentos", label: "Documentos", count: documents.length },
    { key: "servicos", label: "Serviços" },
    { key: "avaliacoes", label: "Avaliações" },
    { key: "historico", label: "Histórico" },
  ];

  return (
    <>
      <Topbar title="Detalhes do prestador" subtitle={p.full_name} />
      <main className="p-6 space-y-6">
        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar name={p.full_name} avatar_url={p?.avatar_url} size={56} />
              <div>
                <p className="text-lg font-bold text-ink-900">{p.full_name}</p>
                <p className="text-sm text-ink-500">{p.headline}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Stars value={p.rating_avg} />
                  <span className="text-xs text-ink-300">({p.rating_count} avaliações)</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-start sm:items-end gap-2">
              <div className="flex items-center gap-2">
                <Badge status={p.status} />
                <Badge status={p.verification_status} />
              </div>
              <ProviderVerificationActions providerId={p.id} verificationStatus={p.verification_status} />
            </div>
          </div>
        </Card>

        <Card noPadding>
          <div className="flex items-center gap-1 border-b border-surface-border px-5 overflow-x-auto">
            {tabs.map((t) => (
              <Link
                key={t.key}
                href={t.key === "perfil" ? `/prestadores/${p.id}` : `/prestadores/${p.id}?tab=${t.key}`}
                className={clsx(
                  "px-3 py-3 text-sm font-medium border-b-2 -mb-px whitespace-nowrap",
                  activeTab === t.key ? "border-accent text-accent" : "border-transparent text-ink-500 hover:text-ink-700"
                )}
              >
                {t.label}
                {t.count !== undefined ? <span className="ml-1 text-ink-300">({t.count})</span> : null}
              </Link>
            ))}
          </div>

          {activeTab === "perfil" && (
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
          )}

          {activeTab === "documentos" && (
            <div className="p-5">
              {documents.length === 0 ? (
                <p className="text-sm text-ink-500">Nenhum documento enviado por este prestador ainda.</p>
              ) : (
                <ul className="divide-y divide-surface-border">
                  {documents.map((doc: any) => (
                    <li key={doc.id} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-lg bg-surface flex items-center justify-center shrink-0">
                          <FileText size={16} className="text-ink-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink-900">{DOC_TYPE_LABELS[doc.doc_type] ?? doc.doc_type}</p>
                          <p className="text-xs text-ink-400">
                            Enviado em {doc.created_at ? new Date(doc.created_at).toLocaleDateString("pt-BR") : "—"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <Badge status={doc.status} />
                        {doc.signed_url ? (
                          <a
                            href={doc.signed_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-accent hover:underline"
                          >
                            Ver documento
                            <ExternalLink size={12} />
                          </a>
                        ) : (
                          <span className="text-xs text-ink-300">Sem arquivo</span>
                        )}
                        <ProviderDocumentActions documentId={doc.id} providerId={p.id} status={doc.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {(activeTab === "servicos" || activeTab === "avaliacoes" || activeTab === "historico") && (
            <div className="p-5">
              <p className="text-sm text-ink-500">Em breve.</p>
            </div>
          )}
        </Card>
      </main>
    </>
  );
}
