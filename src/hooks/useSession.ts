"use client";

import { useEffect, useState } from "react";
import type { User } from "@/types/user";

/** Who is signed in, asked of the server once on load. */
export function useSession() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setUser(data?.user ?? null))
      .catch(() => {}); // offline: stay signed out
  }, []);

  return [user, setUser] as const;
}
