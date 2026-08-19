import clsx from "clsx";

export default function Card({
  title,
  action,
  children,
  className,
  noPadding,
}: {
  title?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}) {
  return (
    <div className={clsx("bg-surface-card border border-surface-border rounded-xl2 shadow-card", className)}>
      {title || action ? (
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
          {title ? <h3 className="font-semibold text-ink-900 text-[15px]">{title}</h3> : <span />}
          {action}
        </div>
      ) : null}
      <div className={noPadding ? "" : "p-5"}>{children}</div>
    </div>
  );
}