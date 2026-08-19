import { Search, Bell } from "lucide-react";

export default function Topbar({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="sticky top-0 z-10 bg-surface/80 backdrop-blur border-b border-surface-border">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4">
        <div className="pl-12 lg:pl-0">
          <h1 className="text-xl font-bold text-ink-900 tracking-tight">{title}</h1>
          {subtitle ? <p className="text-sm text-ink-500 mt-0.5">{subtitle}</p> : null}
        </div>
        {action && <div>{action}</div>}
      </div>
    </header>
  );
}