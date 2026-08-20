"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, ShieldX, RotateCcw } from "lucide-react";
import { updateProviderVerificationAction } from "@/lib/actions";

export default function ProviderVerificationActions({
  providerId,
  verificationStatus,
}: {
  providerId: string;
  verificationStatus?: string;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function setStatus(status: "verificado" | "rejeitado" | "pendente") {
    if (status === "rejeitado" && !window.confirm("Rejeitar o cadastro deste prestador? Ele não aparecerá para os clientes.")) {
      return;
    }
    if (status === "verificado" && !window.confirm("Confirmar verificação? O prestador passará a aparecer para os clientes no app.")) {
      return;
    }

    startTransition(async () => {
      const res = await updateProviderVerificationAction(providerId, status);
      if (res?.error) {
        window.alert(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-2">
      {verificationStatus !== "verificado" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => setStatus("verificado")}
          className="flex items-center gap-1.5 rounded-lg bg-good text-white px-3 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          <ShieldCheck size={15} />
          Verificar prestador
        </button>
      )}
      {verificationStatus !== "rejeitado" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => setStatus("rejeitado")}
          className="flex items-center gap-1.5 rounded-lg border border-surface-border text-bad px-3 py-2 text-sm font-medium hover:bg-bad-light disabled:opacity-50 transition-colors"
        >
          <ShieldX size={15} />
          Rejeitar
        </button>
      )}
      {verificationStatus !== "pendente" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => setStatus("pendente")}
          title="Voltar para pendente"
          className="flex items-center gap-1.5 rounded-lg border border-surface-border text-ink-500 px-2.5 py-2 text-sm hover:bg-surface disabled:opacity-50 transition-colors"
        >
          <RotateCcw size={14} />
        </button>
      )}
    </div>
  );
}
