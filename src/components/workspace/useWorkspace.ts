"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Workspace } from "@/types/workspace";

// Kept between pages, so moving from Finance to Legal shows rows at once while they refresh.
let cache: Workspace | undefined;

/** Set on a project's own pages: everything read below it is that project's alone. */
export const ProjectScope = createContext<number | null>(null);

/** Sends a change. Returns what went wrong, or null. */
export async function send(url: string, method: string, body?: unknown) {
  const response = await fetch(url, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined }).catch(() => null);
  if (response?.ok) return null;
  const reply = (await response?.json().catch(() => null)) as { error?: string } | null;
  return reply?.error ?? "Could not reach the server. Check your connection and try again.";
}

export function useWorkspace() {
  const [data, setData] = useState(cache);
  const [error, setError] = useState("");
  const reload = useCallback(
    () =>
      fetch("/api/workspace")
        .then(async (response) => {
          if (!response.ok) throw new Error();
          cache = (await response.json()) as Workspace;
          setData(cache);
          setError("");
        })
        .catch(() => setError("Could not load the data. Reload the page to try again.")),
    [],
  );
  useEffect(() => {
    void reload();
  }, [reload]);
  const scope = useContext(ProjectScope);
  const scoped = useMemo(
    () =>
      data && scope !== null
        ? // Members and reports belong to no project, so they stay.
          { ...data, projects: data.projects.filter((p) => p.id === scope), records: data.records.filter((r) => r.projectId === scope || r.projectId === null) }
        : data,
    [data, scope],
  );
  return { data: scoped, error, reload };
}
