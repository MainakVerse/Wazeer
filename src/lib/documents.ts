/**
 * The documents an engagement can generate. Each belongs to one step only, so no step offers an earlier step's document.
 * A meeting's recording and transcript are not here: they are captured under Meeting input and Transcripts.
 */
export const DOCUMENTS = [
  { kind: "research", stage: "intake", label: "Client Research Brief", format: "pdf", purpose: "company snapshot, business model, recent developments, stakeholders, likely problems, technology, what is still unknown" },
  { kind: "hypotheses", stage: "intake", label: "Hypotheses Note", format: "pdf", purpose: "a table of hypotheses about the client's problems and our solutions, each with the evidence for it, confidence, and the question that would test it" },
  { kind: "sentiment", stage: "intake", label: "Client Sentiment Report", format: "pdf", purpose: "overall sentiment, intent, urgency and concerns, each backed only by what was said or noted, with transcript times; say plainly when there is not enough evidence" },
  { kind: "assessment", stage: "intake", label: "Intake Assessment", format: "pdf", purpose: "the request, fit with our services, value, effort, feasibility, risks, a scored table of these criteria, information gaps, recommendation" },
  { kind: "gonogo", stage: "intake", label: "Go / No-Go Note", format: "pdf", purpose: "the recommendation (Go, No-Go or Conditional Go) stated first, reasons, a criteria table with scores, conditions, risks of proceeding and of declining, next step, approver sign-off" },
  { kind: "requirements-summary", stage: "discovery", label: "Requirements Summary", format: "pdf", purpose: "a short summary of functional and non-functional requirements in tables with priority and source, assumptions, out of scope, open points" },
  { kind: "feedback", stage: "discovery", label: "Client Feedback", format: "pdf", purpose: "what the client actually said about our understanding and proposal: a table of feedback, who said it, our response, action and status; never invent feedback, and say plainly when none is recorded" },
  { kind: "minutes", stage: "discovery", label: "Meeting Minutes", format: "pdf", purpose: "attendees, discussion by topic, decisions, action items with owners, open points" },
  { kind: "proposal", stage: "discovery", label: "Project Proposal", format: "pdf", purpose: "executive summary, understanding of the need, proposed solution, approach, timeline, team, commercials, assumptions, next steps" },
  { kind: "brd", stage: "discovery", label: "Business Requirements (BRD)", format: "pdf", purpose: "business context, objectives, stakeholders, current and future state, business requirements, success measures, constraints, risks" },
  { kind: "srs", stage: "discovery", label: "Software Requirements (SRS)", format: "pdf", purpose: "scope, user roles, functional requirements with ids, non-functional requirements, data, integrations, acceptance criteria" },
  { kind: "architecture", stage: "discovery", label: "Solution Architecture", format: "pdf", purpose: "drivers, components, data flow, technology choices with reasons, security, deployment, scaling, open decisions" },
  { kind: "pitch", stage: "discovery", label: "Pitch Deck", format: "pptx", purpose: "a client pitch: their problem, our solution, how we deliver, value, timeline, why us, next step" },
  { kind: "kickoff", stage: "discovery", label: "Kickoff Deck", format: "pptx", purpose: "a project kickoff: goals, scope, plan, roles, ways of working, risks, immediate actions" },
  { kind: "requirements", stage: "discovery", label: "Requirements List", format: "csv", purpose: "every requirement", columns: ["ID", "Type", "Requirement", "Priority", "Source", "Acceptance criteria"] },
  { kind: "plan", stage: "discovery", label: "Project Plan", format: "csv", purpose: "a task breakdown by phase", columns: ["Phase", "Task", "Owner role", "Start week", "Duration (days)", "Depends on", "Deliverable"] },
  { kind: "risks", stage: "discovery", label: "Risk Register", format: "csv", purpose: "delivery, technical, commercial and compliance risks", columns: ["ID", "Risk", "Likelihood", "Impact", "Mitigation", "Owner role"] },
  { kind: "estimate", stage: "discovery", label: "Cost Estimate", format: "csv", purpose: "effort and cost by work item, clearly marked as assumptions", columns: ["Work item", "Role", "Person days", "Day rate (INR)", "Cost (INR)", "Assumption"] },
  { kind: "charter", stage: "delivery", label: "Project Charter", format: "pdf", purpose: "purpose, measurable objectives, high-level scope, sponsor and project manager authority, milestone summary, approval sign-off" },
  { kind: "raci", stage: "delivery", label: "RACI Matrix", format: "csv", purpose: "who is responsible, accountable, consulted and informed for each delivery activity, by role", columns: ["Activity", "Responsible", "Accountable", "Consulted", "Informed"] },
  { kind: "communication", stage: "delivery", label: "Communication Plan", format: "csv", purpose: "every recurring meeting and report of the project", columns: ["Communication", "Audience", "Frequency", "Channel", "Owner", "Purpose"] },
  { kind: "status-report", stage: "delivery", label: "Status Report", format: "pdf", purpose: "overall health, progress against milestones, tasks done, in progress and blocked, open risks, decisions needed, next period; only what the task and milestone records show" },
  { kind: "change-request", stage: "delivery", label: "Change Request", format: "pdf", purpose: "a change request form: the change, reason, impact on scope, schedule, cost and risk, options, recommendation, approval; leave unknown entries blank to be filled" },
  { kind: "sprint-plan", stage: "delivery", label: "Sprint Plan", format: "pdf", purpose: "sprint goal, the tasks chosen from the backlog with points and owners, capacity, definition of done, risks to the sprint" },
  { kind: "closure", stage: "delivery", label: "Closure Report", format: "pdf", purpose: "objectives against results, deliverables accepted, open items handed over, lessons learned; say plainly what is not yet complete" },
] as const;

export type Stage = "intake" | "discovery" | "delivery";
export const documentsFor = (stage: Stage) => DOCUMENTS.filter((d) => d.stage === stage);

export type DocumentKind = (typeof DOCUMENTS)[number]["kind"];
export const documentOf = (kind: string) => DOCUMENTS.find((d) => d.kind === kind);
