export type Client = {
  id: number;
  name: string;
  /** SVG markup */
  logo: string | null;
  industry: string;
  city: string;
  contactName: string;
  contactEmail: string;
  status: "Active" | "Prospect" | "On Hold";
  /** INR per year */
  annualValue: number;
  /** YYYY-MM-DD */
  lastContacted: string;
};

export const QUESTION_GROUPS = ["Scope", "Delivery", "Data & Technology", "Commercial", "Peripheral"] as const;
export type QuestionGroup = (typeof QUESTION_GROUPS)[number];

/** Something to ask in the meeting. Ticked once it has been answered. */
export type Question = { id: string; group: QuestionGroup; text: string; done: boolean; origin: "Research" | "Added" | "AI" };

export type Note = { id: string; title: string; text: string; author: string; date: string };

export const SECTIONS = ["overview", "products", "developments", "problems", "technology", "questions"] as const;
export type SectionKey = (typeof SECTIONS)[number];
/** The sections that are lists of bullets; the others are a paragraph. */
export const LISTS: readonly SectionKey[] = ["developments", "problems", "questions"];

/** What a client's own page shows, stored as JSON beside the client. */
export type ClientResearchData = {
  sector: string;
  website: string;
  engagement: string;
  reviewed: boolean;
  /** YYYY-MM-DD */
  updatedAt: string;
  updatedBy: string;
  /** What was typed when the client was added; research is repeated with it. */
  brief: { details: string; industry: string; city: string; source: string; url: string };
  overview: string;
  products: string;
  developments: string[];
  problems: string[];
  technology: string;
  questions: string[];
  approved: SectionKey[];
  /** Sections inferred rather than read from a source. */
  assumptions: SectionKey[];
  questionnaire: Question[];
  notes: Note[];
  contacts: { name: string; role: string }[];
  /** `date` is empty when the page does not say. */
  sources: { title: string; url: string; date: string; section?: SectionKey }[];
};

export type ClientFile = { id: number; name: string; size: number; author: string; date: string };

export type ClientDetails = ClientResearchData & { id: number; name: string; logo: string | null; intakeId: number | null; files: ClientFile[] };
