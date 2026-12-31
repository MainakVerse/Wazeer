export type Intake = {
  id: number;
  client: string;
  /** SVG markup */
  logo: string | null;
  title: string;
  service: string;
  source: "Referral" | "Website" | "Email" | "Event" | "Outreach";
  owner: string;
  priority: "High" | "Medium" | "Low";
  status: "New" | "In Review" | "Approved";
  /** INR */
  estimate: number;
  /** YYYY-MM-DD */
  received: string;
};

import type { IntakeSource } from "@/lib/intake-sources";

export const DISCOVERY_STATUSES = ["In Progress", "On Hold", "Done"] as const;
export type DiscoveryStatus = (typeof DISCOVERY_STATUSES)[number];

/** A row of the Discovery page. */
export type Engagement = {
  id: number;
  client: string;
  /** SVG markup */
  logo: string | null;
  industry: string;
  title: string;
  service: string;
  owner: string;
  /** YYYY-MM-DD */
  updated: string;
  status: DiscoveryStatus;
};

export type Meeting = {
  id: number;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  duration: string;
  /** The stored recording, when there is one. */
  fileId?: number;
  participants: string[];
  transcript: { at: string; speaker: string; you: boolean; text: string }[];
};

/** What an intake's own page shows, stored as JSON beside the intake. */
export type IntakeData = {
  /** YYYY-MM-DD */
  savedAt: string;
  /** Newest last; an intake can take several meetings. */
  meetings: Meeting[];
  form: {
    problem: string;
    outcome: string;
    stakeholders: string[];
    scope: string;
    constraints: string;
    budget: string;
    timeline: string;
    questions: string;
    nextStep: string;
    owner: string;
    /** YYYY-MM-DD */
    due: string;
  };
  /** The parts of the research the user chose; all of them when absent. */
  sources?: IntakeSource[];
  /** Present once the intake has moved on to discovery. */
  discovery?: { status: DiscoveryStatus };
  /** Typed by the user. */
  notes?: string;
  /** Written by the last analysis. */
  gist?: string;
  signals: { kind: "Intent" | "Concerns" | "Urgency" | "Sentiment"; text: string; at: string }[];
  attachments: { name: string; size: string }[];
  activity: { text: string; author: string; date: string }[];
};

/** The latest attempt at one kind of document. `readyId` is the newest version that can be opened. */
export type IntakeDocument = { id: number; kind: string; status: "pending" | "ready" | "failed"; readyId: number | null; date: string };

export type IntakeDetails = IntakeData & { id: number; client: string; title: string; status: Intake["status"]; documents: IntakeDocument[] };

/** A piece of AI work, as the notification bell lists it. */
export type Notice = {
  id: number;
  intakeId: number;
  /** The intake has moved on to discovery, so that is where the work is opened. */
  discovery: boolean;
  client: string;
  type: "analyse" | "transcribe" | "documents";
  status: "running" | "done" | "failed";
  summary: string;
  seen: boolean;
  /** ISO time */
  at: string;
  /** Documents written so far, of `total`. */
  done: number;
  total: number;
};
