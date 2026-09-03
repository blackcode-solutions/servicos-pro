"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { updatePlatformSettingAction } from "@/lib/actions";

type FieldType = "text" | "number" | "boolean" | "select";

export default function SettingRow({
  settingKey,
  label,
  description,
  value,
  type,
  options,
  suffix,
}: {
  settingKey: string;
  label: string;
  description?: string;
  value: any;
  type: FieldType;
  options?: { value: string; label: string }[];
  suffix?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    const fd = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await updatePlatformSettingAction(settingKey, fd);
      if (res?.error) {
        setError(res.error);
        return;
      }
      setSaved(true);
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
    >
      <div>
        <p className="text-ink-900 font-medium">{label}</p>
        {description ? <p className="text-xs text-ink-400 mt-0.5">{description}</p> : null}
      </div>

      <div className="flex items-center gap-2">
        {type === "boolean" ? (
          <label className="flex items-center gap-2 text-ink-700">
            <input type="checkbox" name={settingKey} defaultChecked={Boolean(value)} />
            Ativado
          </label>
        ) : type === "select" ? (
          <select
            name={settingKey}
            defaultValue={String(value)}
            className="border border-surface-border rounded-lg px-3 py-1.5 text-sm bg-white"
          >
            {options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ) : (
          <div className="relative">
            <input
              name={settingKey}
              type={type === "number" ? "number" : "text"}
              step={type === "number" ? "0.1" : undefined}
              defaultValue={value ?? ""}
              className="border border-surface-border rounded-lg px-3 py-1.5 text-sm w-48"
            />
            {suffix ? (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-400">{suffix}</span>
            ) : null}
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-accent rounded-lg disabled:opacity-60 hover:opacity-90 whitespace-nowrap"
        >
          {saved && !pending ? <Check size={12} /> : null}
          {pending ? "Salvando..." : saved ? "Salvo" : "Salvar"}
        </button>
      </div>

      {error ? <p className="text-xs text-bad basis-full">{error}</p> : null}
    </form>
  );
}
