"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateServiceRequestStatusAction } from "@/lib/actions";

const DONE_STATUSES = ["concluido", "cancelado_cliente", "cancelado_prestador", "recusado", "no_show"];

export default function RequestStatusActions({ id, status }: { id: string; status: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  if (DONE_STATUSES.includes(status)) {
    return null;
  }

  function handleComplete() {
    if (!window.confirm("Marcar esta solicitação como concluída?")) return;
    startTransition(async () => {
      const res = await updateServiceRequestStatusAction(id, "concluido");
      if (res?.error) {
        window.alert(res.error);
        return;
      }
      router.refresh();
    });
  }

  function handleCancel() {
    const reason = window.prompt("Motivo do cancelamento (opcional):") || undefined;
    if (reason === undefined && !window.confirm("Cancelar esta solicitação?")) return;
    startTransition(async () => {
      const res = await updateServiceRequestStatusAction(id, "cancelado_cliente", reason);
      if (res?.error) {
        window.alert(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleComplete}
        disabled={pending}
        className="w-full bg-navy-900 text-white rounded-lg py-2.5 text-sm font-medium disabled:opacity-60"
      >
        {pending ? "Salvando..." : "Marcar como concluída"}
      </button>
      <button
        type="button"
        onClick={handleCancel}
        disabled={pending}
        className="w-full border border-bad text-bad rounded-lg py-2.5 text-sm font-medium disabled:opacity-60"
      >
        {pending ? "Salvando..." : "Cancelar solicitação"}
      </button>
    </div>
  );
}
