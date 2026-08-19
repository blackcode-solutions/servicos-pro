"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import { updateReportStatusAction } from "@/lib/actions";

export default function ReportRowActions({ report }: { report: { id: string; status?: string } }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function setStatus(status: "resolvida" | "arquivada" | "em_analise") {
    if (status === "arquivada" && !window.confirm("Cancelar (arquivar) esta denúncia?")) return;

    startTransition(async () => {
      const res = await updateReportStatusAction(report.id, status);
      if (res?.error) {
        window.alert(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-2.5">
      {report.status !== "resolvida" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => setStatus("resolvida")}
          title="Marcar como resolvida"
          className="text-ink-400 hover:text-good disabled:opacity-50 transition-colors"
        >
          <CheckCircle2 size={16} />
        </button>
      )}
      {report.status !== "arquivada" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => setStatus("arquivada")}
          title="Cancelar denúncia"
          className="text-ink-400 hover:text-bad disabled:opacity-50 transition-colors"
        >
          <XCircle size={16} />
        </button>
      )}
      {report.status !== "em_analise" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => setStatus("em_analise")}
          title="Reabrir denúncia"
          className="text-ink-400 hover:text-accent disabled:opacity-50 transition-colors"
        >
          <RotateCcw size={15} />
        </button>
      )}
    </div>
  );
}
