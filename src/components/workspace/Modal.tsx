"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";

/** A dialog with a title, a scrolling body and a row of buttons. */
export function Modal({ title, actions, onClose, children }: { title: string; actions?: ReactNode; onClose: () => void; children: ReactNode }) {
  return (
    <dialog ref={(node) => { if (node && !node.open) node.showModal(); }} onClose={onClose} aria-label={title} className="m-auto w-[820px] max-w-[94vw] rounded-2xl p-0 text-[#071358] shadow-2xl backdrop:bg-[#06185a]/50">
      <div className="flex max-h-[90dvh] flex-col gap-3 p-5">
        <div className="flex shrink-0 items-center justify-between gap-2">
          <h2 className="text-[19px] font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer rounded-lg p-1 hover:bg-[#eef3fe]"><X size={22} aria-hidden /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto">{children}</div>
        {actions && <div className="flex shrink-0 flex-wrap justify-end gap-3">{actions}</div>}
      </div>
    </dialog>
  );
}
