"use client";

import { useState, type ReactNode } from "react";
import { X } from "lucide-react";

export default function Modal({
  trigger,
  title,
  children,
}: {
  trigger: ReactNode;
  title: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <span onClick={() => setOpen(true)} className="inline-flex">
        {trigger}
      </span>
      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white rounded-xl2 shadow-card w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border sticky top-0 bg-white">
              <h3 className="font-semibold text-ink-900 text-[15px]">{title}</h3>
              <button onClick={() => setOpen(false)} className="text-ink-300 hover:text-ink-700">
                <X size={18} />
              </button>
            </div>
            <div className="p-5">{children(() => setOpen(false))}</div>
          </div>
        </div>
      ) : null}
    </>
  );
}
