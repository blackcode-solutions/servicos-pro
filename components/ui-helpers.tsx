import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import clsx from "clsx";

export function Avatar({ 
  name, 
  size = 36, 
  avatar_url 
}: { 
  name?: string; 
  size?: number; 
  avatar_url?: string | null;
}) {
  // Se tiver avatar_url, mostra a imagem
  if (avatar_url) {
    return (
      <img
        src={avatar_url}
        alt={name || "Avatar"}
        style={{ height: size, width: size }}
        className="rounded-full object-cover shrink-0"
      />
    );
  }

  // Fallback: mostrar iniciais
  const safeName = typeof name === "string" && name.trim().length > 0 ? name.trim() : "?";
  const initials = safeName
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const colors = [
    "bg-blue-100 text-blue-700",
    "bg-emerald-100 text-emerald-700",
    "bg-amber-100 text-amber-700",
    "bg-violet-100 text-violet-700",
    "bg-rose-100 text-rose-700",
    "bg-cyan-100 text-cyan-700",
  ];
  const idx = safeName.charCodeAt(0) % colors.length;

  return (
    <div
      style={{ height: size, width: size }}
      className={clsx(
        "rounded-full flex items-center justify-center font-semibold shrink-0",
        colors[idx]
      )}
    >
      <span style={{ fontSize: size * 0.38 }}>{initials}</span>
    </div>
  );
}

export function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1">
      <Star size={14} className="fill-amber-400 text-amber-400" />
      <span className="text-sm font-medium text-ink-900">{value.toFixed(1)}</span>
    </span>
  );
}

export function Pagination({
  page = 1,
  totalPages,
  totalLabel,
}: {
  page?: number;
  totalPages: number;
  totalLabel: string;
}) {
  const pages = Array.from({ length: Math.min(totalPages, 3) }, (_, i) => i + 1);
  return (
    <div className="flex items-center justify-between px-5 py-4 border-t border-surface-border">
      <p className="text-xs text-ink-500">{totalLabel}</p>
      <div className="flex items-center gap-1">
        <button className="h-7 w-7 rounded-md border border-surface-border text-ink-500 flex items-center justify-center hover:bg-surface disabled:opacity-40">
          <ChevronLeft size={14} />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            className={clsx(
              "h-7 w-7 rounded-md text-xs font-medium flex items-center justify-center",
              p === page ? "bg-accent text-white" : "text-ink-500 hover:bg-surface"
            )}
          >
            {p}
          </button>
        ))}
        <span className="text-ink-300 text-xs px-1">…</span>
        <button className="h-7 w-7 rounded-md text-xs font-medium text-ink-500 hover:bg-surface flex items-center justify-center">
          {totalPages}
        </button>
        <button className="h-7 w-7 rounded-md border border-surface-border text-ink-500 flex items-center justify-center hover:bg-surface">
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

export function SearchInput({ placeholder }: { placeholder: string }) {
  return (
    <div className="flex items-center gap-2 bg-white border border-surface-border rounded-lg px-3 py-2 w-full sm:w-72">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="text-ink-300 shrink-0">
        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
        <path d="m20 20-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <input placeholder={placeholder} className="text-sm outline-none w-full placeholder:text-ink-300" />
    </div>
  );
}

export function FilterButton() {
  return (
    <button className="flex items-center gap-2 border border-surface-border rounded-lg px-3 py-2 text-sm text-ink-700 bg-white hover:bg-surface">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      Filtros
    </button>
  );
}

export function Tabs({
  tabs,
  active,
}: {
  tabs: { label: string; count?: number }[];
  active: number;
}) {
  return (
    <div className="flex items-center gap-1 border-b border-surface-border px-5">
      {tabs.map((t, i) => (
        <div
          key={t.label}
          className={clsx(
            "px-3 py-3 text-sm font-medium border-b-2 -mb-px cursor-default",
            i === active
              ? "border-accent text-accent"
              : "border-transparent text-ink-500"
          )}
        >
          {t.label}
          {t.count !== undefined ? (
            <span className="ml-1 text-ink-300">({t.count})</span>
          ) : null}
        </div>
      ))}
    </div>
  );
}