"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";
import { updateProviderDocumentStatusAction } from "@/lib/actions";

export default function ProviderDocumentActions({
  documentId,
  providerId,
  status,
}: {
  documentId: string;
  providerId: string;
  status?: string;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function setStatus(next: "aprovado" | "rejeitado") {
    if (next === "rejeitado" && !window.confirm("Rejeitar este documento?")) return;

    startTransition(async () => {
      const res = await updateProviderDocumentStatusAction(documentId, providerId, next);
      if (res?.error) {
        window.alert(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-2.5">
      {status !== "aprovado" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => setStatus("aprovado")}
          title="Aprovar documento"
          className="text-ink-400 hover:text-good disabled:opacity-50 transition-colors"
        >
          <CheckCircle2 size={16} />
        </button>
      )}
      {status !== "rejeitado" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => setStatus("rejeitado")}
          title="Rejeitar documento"
          className="text-ink-400 hover:text-bad disabled:opacity-50 transition-colors"
        >
          <XCircle size={16} />
        </button>
      )}
    </div>
  );
}
