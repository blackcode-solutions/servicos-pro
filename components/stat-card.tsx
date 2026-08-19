import clsx from "clsx";
import { ArrowUpRight, ArrowDownRight, LucideIcon } from "lucide-react";

export default function StatCard({
  label,
  value,
  delta,
  icon: Icon,
  sublabel,
}: {
  label: string;
  value: string | number;
  delta?: string;
  icon?: LucideIcon;
  sublabel?: string;
}) {
  const positive = delta ? !delta.startsWith("-") : true;
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl2 p-5 shadow-card">
      <div className="flex items-start justify-between">
        <p className="text-sm text-ink-500">{label}</p>
        {Icon ? (
          <div className="h-8 w-8 rounded-lg bg-accent-light flex items-center justify-center text-accent">
            <Icon size={16} />
          </div>
        ) : null}
      </div>
      <div className="flex items-end gap-2 mt-2">
        <p className="text-2xl font-bold text-ink-900 tracking-tight">{value}</p>
        {delta ? (
          <span
            className={clsx(
              "flex items-center gap-0.5 text-xs font-semibold pb-1",
              positive ? "text-good" : "text-bad"
            )}
          >
            {positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {delta}
          </span>
        ) : null}
      </div>
      {sublabel ? <p className="text-xs text-ink-300 mt-1">{sublabel}</p> : null}
    </div>
  );
}