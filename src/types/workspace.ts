export type Project = {
  id: number;
  code: string;
  name: string;
  clientId: number;
  client: string;
  /** INR */
  value: number;
  status: "In Progress" | "At Risk" | "Completed";
};

/** A row behind one of the tabs; the fields of each kind are in lib/records.ts. */
export type Entry = { id: number; kind: string; projectId: number | null; data: Record<string, string | number> };

export type Saved = Record<string, Record<string, string | number | boolean>>;

export type Workspace = { projects: Project[]; records: Entry[]; settings: Saved };
