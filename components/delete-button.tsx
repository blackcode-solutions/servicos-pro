"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import type { ActionResult } from "@/lib/actions";

export default function DeleteButton({
  action,
  id,
  confirmMessage,
  label,
}: {
  action: (id: string) => Promise<ActionResult>;
  id: string;
  confirmMessage: string;
  label?: string;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function handleClick() {
    if (!window.confirm(confirmMessage)) return;
    startTransition(async () => {
      const res = await action(id);
      if (res?.error) {
        window.alert(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      title={label ?? "Excluir"}
      className="text-ink-400 hover:text-bad disabled:opacity-50 transition-colors"
    >
      <Trash2 size={15} />
    </button>
  );
}
