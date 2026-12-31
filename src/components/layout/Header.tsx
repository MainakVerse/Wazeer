"use client";

import { Bell, CircleQuestionMark, LogOut, Search } from "lucide-react";
import type { ReactNode } from "react";
import { initials, logOut } from "@/components/layout/Sidebar";
import { useStudio } from "@/components/layout/Studio";

/** Height in CSS pixels. The header sits outside the scaled canvas, so it is the same on every screen and page. */
export const HEADER_HEIGHT = 64;

const ROUND = "flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#d5def5] bg-white text-[#0a1240] hover:bg-[#eef3fe]";

/** The header of every studio page. Only the title differs between pages. */
export function Header({ title, left = 0, children }: {
  title: string;
  /** Width of the sidebar beside it, in CSS pixels; 0 on narrow screens, which have none. */
  left?: number;
  /** Passing state, such as active filters. */
  children?: ReactNode;
}) {
  const { user } = useStudio();
  return (
    <header className="absolute right-0 top-0 z-30 flex items-center gap-2 border-b border-[#dce3f5] bg-white px-4 text-[#0a1240] sm:px-6" style={{ left, height: HEADER_HEIGHT }}>
      <h1 className="mr-auto truncate font-heading text-2xl font-bold">{title}</h1>
      {children}
      <button type="button" className={ROUND} aria-label="Search" title="Search"><Search size={20} /></button>
      <button type="button" className={ROUND} aria-label="Help" title="Help"><CircleQuestionMark size={22} /></button>
      <button type="button" className={`${ROUND} relative`} aria-label="Notifications" title="Notifications">
        <Bell size={20} />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#0b5cf5]" />
      </button>
      {left ? (
        <span title={user.name} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#2a35e8,#6a2ff2)] text-sm font-bold text-white">{initials(user.name)}</span>
      ) : (
        <button type="button" className={ROUND} onClick={logOut} aria-label="Log out" title="Log out"><LogOut size={18} /></button>
      )}
    </header>
  );
}
