"use client";

import { createContext, use, useState, type ReactNode } from "react";
import type { User } from "@/types/user";

const StudioContext = createContext<{ user: User; collapsed: boolean; toggle: () => void } | null>(null);

/** Lives in the studio layout, so it carries over from one page to the next. */
export function StudioProvider({ user, children }: { user: User; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  return <StudioContext value={{ user, collapsed, toggle: () => setCollapsed((c) => !c) }}>{children}</StudioContext>;
}

export function useStudio() {
  const studio = use(StudioContext);
  if (!studio) throw new Error("useStudio must be used inside the studio layout");
  return studio;
}
