"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Percent, Check } from "lucide-react";
import { updatePlatformSettingAction } from "@/lib/actions";

// Form inline pra editar `platform_settings.platform_commission_pct` — o
// percentual retido pela plataforma em cada cobrança nova. A Edge Function
// `create-charge` (no app) lê esse valor direto do banco a cada cobrança,
// então a mudança aqui já vale pro próximo pagamento, sem precisar de
// deploy nenhum.
export default function CommissionForm({ currentValue }: { currentValue: number }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [value, setValue] = useState(String(currentValue ?? 0));
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    const fd = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await updatePlatformSettingAction("platform_commission_pct", fd);
      if (res?.error) {
        setError(res.error);
        return;
      }
      setSaved(true);
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row sm:items-end gap-3">
      <div>
        <label className="text-xs font-medium text-ink-500">Comissão da plataforma</label>
        <div className="mt-1 relative w-40">
          <input
            name="platform_commission_pct"
            type="number"
            step="0.1"
            min="0"
            max="100"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            required
            className="w-full border border-surface-border rounded-lg pl-3 pr-8 py-2 text-sm font-medium"
          />
          <Percent size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400" />
        </div>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-accent rounded-lg disabled:opacity-60 hover:opacity-90"
      >
        {saved && !pending ? <Check size={14} /> : null}
        {pending ? "Salvando..." : saved ? "Salvo" : "Salvar"}
      </button>
      {error ? <p className="text-sm text-bad sm:ml-2 sm:self-center">{error}</p> : null}
      <p className="text-xs text-ink-300 sm:ml-2 sm:self-center">
        Aplicada em toda cobrança nova (Pix ou cartão) a partir de agora.
      </p>
    </form>
  );
}
