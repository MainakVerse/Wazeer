/** Discovery's fields, documents and the rules for moving on to Build. Used on both sides. */

export const TEXT_FIELDS = [
  "owner", "nextStep", "due",
  "problem", "outcome", "successMeasures",
  "decisionMaker", "users",
  "process", "painPoints", "systems", "integrations", "dataSources", "access",
  "inScope", "outScope", "assumptions", "constraints", "dependencies", "risks", "openQuestions",
] as const;
export type TextField = (typeof TEXT_FIELDS)[number];

export const PRIORITIES = ["unknown", "Must", "Should", "Could"] as const;
export type Requirement = { id: string; text: string; priority: (typeof PRIORITIES)[number]; source: string };
export type Contact = { name: string; role: string };
export type Fields = Record<TextField, string> & { contacts: Contact[]; requirements: Requirement[] };

/** The fields of each tab that AI can fill, one tab at a time. */
export const STEPS = {
  "Overview": ["problem", "outcome", "successMeasures"],
  "Stakeholders & Meetings": ["decisionMaker", "users", "contacts"],
  "Current State": ["process", "painPoints", "systems", "integrations", "dataSources", "access"],
  "Requirements & Scope": ["requirements", "inScope", "outScope", "assumptions", "constraints", "dependencies", "risks", "openQuestions"],
} as const satisfies Record<string, readonly (keyof Fields)[]>;
export type Step = keyof typeof STEPS;

/** Whether a field already says something. */
export const filled = (value: Fields[keyof Fields]) => (typeof value === "string" ? known(value) : value.length > 0);

export const DOC_KINDS = [["summary", "Discovery Summary"], ["sow", "Statement of Work"]] as const;
export type DocKind = (typeof DOC_KINDS)[number][0];
export type DocStatus = "draft" | "approved" | "shared";
/** `rev` goes up with every change of the text; `version` is that of the last approved copy. */
export type Doc = { content: string; status: DocStatus; version: number; rev: number };

export type DiscoveryData = { stage: "Discovery" | "Build"; fields: Fields; docs: Record<DocKind, Doc> };

export const APPROVAL_METHODS = ["Email", "Signed document", "Meeting", "Phone call", "Other"] as const;
export type Version = {
  kind: DocKind;
  version: number;
  content: string;
  approvedBy: string;
  approvedAt: string;
  sharedAt: string | null;
  clientApprover: string | null;
  clientDate: string | null;
  clientMethod: string | null;
};

/** Empty, or the word itself, means nobody knows yet. */
export const known = (value: string) => !["", "unknown"].includes(value.trim().toLowerCase());
export const lines = (value: string) => value.split("\n").map((l) => l.replace(/^\s*[•*-]\s*/, "").trim()).filter(known);

/** The client's approval of the statement of work as it now reads; an edited one has none. */
export const sowApproval = (docs: DiscoveryData["docs"], versions: readonly Version[]) =>
  docs.sow.status === "draft" ? undefined : versions.find((v) => v.kind === "sow" && v.version === docs.sow.version && v.clientApprover);

/** What still stands in the way of Build. Empty when the engagement may move on. */
export function blockers({ fields, docs }: DiscoveryData, versions: readonly Version[]) {
  return [
    !known(fields.problem) && "Fill in the problem statement",
    !known(fields.successMeasures) && "Fill in a success measure",
    !lines(fields.inScope).length && "List what is in scope",
    !lines(fields.outScope).length && "List what is out of scope",
    !sowApproval(docs, versions) && "Record the client's approval of the current statement of work",
  ].filter((b): b is string => Boolean(b));
}
