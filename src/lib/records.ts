/** The fields of every kind of record. The forms, the tables and the server's validation all come from here. */
export type Field = {
  key: string;
  label: string;
  type: "text" | "email" | "money" | "number" | "date" | "select" | "member" | "project";
  options?: readonly string[];
  optional?: boolean;
};

const PROJECT: Field = { key: "projectId", label: "Project", type: "project" };
const select = (key: string, label: string, ...options: string[]): Field => ({ key, label, type: "select", options });
const text = (key: string, label: string): Field => ({ key, label, type: "text" });
const money = (key: string, label: string): Field => ({ key, label, type: "money" });
const date = (key: string, label: string): Field => ({ key, label, type: "date" });
const number = (key: string, label: string): Field => ({ key, label, type: "number" });

export const KINDS: Record<string, readonly Field[]> = {
  invoice: [text("number", "Invoice No."), PROJECT, money("amount", "Amount"), date("issued", "Issued"), date("due", "Due"), select("status", "Status", "Draft", "Sent", "Paid")],
  expense: [text("title", "Expense"), PROJECT, select("category", "Category", "Cloud", "Software", "Travel", "Subcontractor", "Other"), text("vendor", "Vendor"), money("amount", "Amount"), date("date", "Date"), select("status", "Status", "Pending", "Approved", "Paid")],
  resource: [{ key: "person", label: "Person", type: "member" }, text("role", "Role"), PROJECT, { key: "hours", label: "Hours", type: "number" }, money("rate", "Hourly Rate"), date("month", "Month"), select("status", "Status", "Planned", "Logged")],
  contract: [text("title", "Contract"), PROJECT, select("type", "Type", "MSA", "SOW", "MSA + SOW", "NDA", "DPA"), money("value", "Value"), date("start", "Start"), date("end", "End"), text("obligations", "Key Obligations"), select("status", "Status", "Draft", "Signed")],
  compliance: [text("title", "Obligation / Action"), PROJECT, select("regulation", "Regulation", "DPDP Act 2023", "Data Residency", "ISO 27001", "RBI", "RERA", "IP", "Contract"), { key: "owner", label: "Owner", type: "member" }, date("due", "Due"), select("status", "Status", "Open", "Done")],
  asset: [text("title", "Asset"), PROJECT, select("type", "Type", "Source Code", "Model", "Trademark", "Copyright", "Patent"), select("holder", "Held By", "Client", "Wazeer", "Shared"), select("status", "Status", "Pending", "Filed", "Assigned", "Licensed")],
  dispute: [text("title", "Matter"), PROJECT, select("type", "Type", "Payment", "Scope", "Compliance", "IP"), money("amount", "Amount"), date("raised", "Raised"), { ...date("next", "Next Step By"), optional: true }, select("status", "Status", "Open", "In Negotiation", "Resolved")],
  plan: [text("title", "Owner"), PROJECT, date("start", "Start Date"), date("end", "End Date"), number("progress", "Progress (%)")],
  codeScan: [text("title", "Repository"), PROJECT, text("branch", "Branch"), select("scan", "Scan Type", "Full Scan", "Incremental"), number("critical", "Critical"), number("medium", "Medium"), number("low", "Low"), number("score", "Quality Score"), date("date", "Scan Date"), select("status", "Status", "In Progress", "On Hold", "Completed")],
  finding: [text("title", "Issue Title"), PROJECT, select("severity", "Severity", "Critical", "High", "Medium", "Low"), select("type", "Type", "SAST", "Dependency", "Configuration", "Secret Scan", "IaC Scan"), text("file", "Component / File"), { ...text("cve", "CVE / ID"), optional: true }, date("due", "Due Date"), select("status", "Status", "Open", "In Progress", "Resolved")],
  component: [text("title", "Service / Component"), PROJECT, select("type", "Type", "API", "Service", "Integration", "Infrastructure", "Frontend"), number("response", "Avg. Response (ms)"), number("p95", "P95 (ms)"), number("throughput", "Throughput (req/s)"), number("errors", "Error Rate (%)"), number("availability", "Availability (%)"), date("date", "Measured"), select("status", "Health", "Healthy", "At Risk", "Degraded")],
  deployment: [text("title", "Service"), PROJECT, text("version", "Version"), select("environment", "Environment", "Production", "Staging", "Development"), { ...number("minutes", "Duration (min)"), optional: true }, date("date", "Date"), select("status", "Status", "In Progress", "Success", "Failed")],
  task: [text("title", "Summary"), PROJECT, select("type", "Type", "Epic", "Story", "Task", "Bug"), select("priority", "Priority", "Highest", "High", "Medium", "Low"), { key: "assignee", label: "Assignee", type: "member", optional: true }, { ...date("due", "Due Date"), optional: true }, { ...number("points", "Story Points"), optional: true }, { ...text("phase", "Phase"), optional: true }, select("status", "Status", "Backlog", "To Do", "In Progress", "In Review", "Done")],
  milestone: [text("title", "Milestone"), PROJECT, text("phase", "Phase"), text("deliverable", "Deliverable"), date("due", "Due"), select("status", "Status", "Planned", "In Progress", "Done")],
  risk: [text("title", "Description"), PROJECT, select("type", "Type", "Risk", "Issue", "Assumption", "Dependency"), select("likelihood", "Likelihood", "High", "Medium", "Low"), select("impact", "Impact", "High", "Medium", "Low"), text("mitigation", "Mitigation"), { key: "owner", label: "Owner", type: "member", optional: true }, select("status", "Status", "Open", "Mitigating", "Closed")],
  member: [text("title", "Name"), { key: "email", label: "Email", type: "email" }, select("role", "Role", "Admin", "Finance", "Legal", "Project Owner", "Member"), select("status", "Status", "Active", "Invited", "Suspended")],
};

export const EDIT_PROJECT: readonly Field[] = [text("name", "Project"), money("value", "Project Value"), select("status", "Status", "In Progress", "At Risk", "Completed")];

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Checks submitted values against the fields. Unknown keys are dropped; `projectId` comes back apart. */
export function clean(fields: readonly Field[], input: Record<string, unknown>) {
  const data: Record<string, string | number> = {};
  let projectId: number | null = null;
  for (const { key, label, type, options, optional } of fields) {
    const raw = String(input[key] ?? "").trim();
    if (!raw) {
      if (!optional) return { error: `${label} is required.` };
      data[key] = "";
      continue;
    }
    if (type === "money" || type === "number" || type === "project") {
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0 || n > 1e12) return { error: `${label} must be a positive number.` };
      if (type === "project") projectId = n;
      else data[key] = n;
    } else if (raw.length > 200) return { error: `${label} is too long.` };
    else if (type === "date" && !(DATE.test(raw) && !Number.isNaN(Date.parse(raw)))) return { error: `${label} must be a date.` };
    else if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) return { error: `${label} must be an email address.` };
    else if (options && !options.includes(raw)) return { error: `${label} is not one of the choices.` };
    else data[key] = raw;
  }
  return { data, projectId };
}
