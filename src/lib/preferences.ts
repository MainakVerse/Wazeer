/** The Settings tabs after General: what each one saves, and the value it starts with. */
export type Option = { key: string; label: string; detail?: string; type: "text" | "number" | "select" | "switch"; options?: readonly string[]; value: string | number | boolean };

const on = (key: string, label: string, detail: string, value = true): Option => ({ key, label, detail, type: "switch", value });
const choice = (key: string, label: string, ...options: string[]): Option => ({ key, label, type: "select", options, value: options[0] });
const text = (key: string, label: string, value: string): Option => ({ key, label, type: "text", value });
const number = (key: string, label: string, value: number): Option => ({ key, label, type: "number", value });

export const SECTIONS: Record<string, readonly (readonly [string, readonly Option[]])[]> = {
  Organization: [
    ["Legal Entity", [text("legalName", "Registered Name", "Intime Group of Companies"), choice("entity", "Entity Type", "Private Limited", "LLP", "Partnership", "Proprietorship"), text("cin", "CIN / Registration No.", ""), text("website", "Website", "")]],
    ["Operations", [choice("fiscal", "Financial Year", "April – March", "January – December"), choice("week", "Working Week", "Monday – Friday", "Monday – Saturday"), text("departments", "Departments", "Delivery, Finance, Legal, Sales"), number("hours", "Billable Hours per Day", 8)]],
  ],
  "Access & Security": [
    ["Sign-in", [on("mfa", "Require two-step sign-in", "Members confirm each new device."), on("sso", "Single sign-on only", "Block password sign-in.", false), number("timeout", "Session Timeout (minutes)", 60), number("password", "Minimum Password Length", 10)]],
    ["Network", [text("allowlist", "Allowed IP Ranges", ""), on("alerts", "Alert on unusual sign-in", "Email admins about new locations.")]],
  ],
  Integrations: [
    ["Connected Tools", [on("slack", "Slack", "Project alerts in channels.", false), on("github", "GitHub", "Repositories for code analysis.", false), on("google", "Google Workspace", "Calendar and Drive.", false), on("tally", "Tally", "Sync invoices and expenses.", false), on("jira", "Jira", "Tasks and sprints.", false)]],
    ["Webhooks", [text("webhook", "Webhook URL", ""), choice("events", "Send", "All events", "Finance events", "Legal events")]],
  ],
  Notifications: [
    ["Finance", [on("overdue", "Overdue invoices", "When a sent invoice passes its due date."), on("budget", "Cost over budget", "When project cost passes 75% of value."), on("expense", "Expense approvals", "When an expense waits for approval.")]],
    ["Legal & Delivery", [on("renewal", "Contract renewals", "30 days before a contract ends."), on("compliance", "Compliance actions", "When an obligation is due soon."), choice("digest", "Email Digest", "Daily", "Weekly", "Off")]],
  ],
  Automation: [
    ["Workflows", [on("project", "Create a project from an approved intake", "Carry the client and estimate across.", false), on("remind", "Send payment reminders", "3 days before and after the due date."), on("renew", "Open a renewal task", "When a contract is 30 days from its end."), on("report", "Monthly finance summary", "Write an AI report on the 1st.", false)]],
    ["Rules", [number("approval", "Expense Approval Above (₹)", 50000), number("remindDays", "Reminder Lead (days)", 3)]],
  ],
  "Data & Privacy": [
    ["Retention", [choice("retention", "Keep project records for", "7 years", "5 years", "3 years"), choice("region", "Data Region", "India (Mumbai)", "Singapore", "EU (Frankfurt)")]],
    ["Privacy", [on("masking", "Mask client contacts in exports", "Hide names and emails."), on("training", "Allow AI reports", "Send project figures to OpenAI to write reports."), text("officer", "Data Protection Officer", "Sneha Das")]],
  ],
  Advanced: [
    ["API & Limits", [on("api", "Enable API access", "Allow tokens for outside systems.", false), number("rate", "API Requests per Minute", 60)]],
    ["Experimental", [on("beta", "Early features", "Try features before release.", false), on("debug", "Verbose logs", "Record extra detail for support.", false)]],
  ],
};

/** The General tab has its own layout; these are the fields it saves. */
export const GENERAL: readonly Option[] = [
  text("workspace", "Workspace Name", "Intime Group Workspace"), text("slug", "Workspace Slug", "intime-group"),
  text("company", "Company Name", "Intime Group of Companies"), choice("industry", "Industry", "Technology & Consulting", "Finance", "Manufacturing", "Healthcare", "Education"),
  text("gstin", "GSTIN / PAN", "19ABCDE1234F1Z5"), text("address", "Registered Address", "Kolkata, West Bengal, India – 700001"),
  choice("language", "Default Language", "English (India)", "English (US)", "Hindi", "Bengali"), choice("currency", "Currency", "INR – Indian Rupee (₹)", "USD – US Dollar ($)"),
  choice("zone", "Time Zone", "(GMT+05:30) Kolkata", "(GMT+00:00) UTC"), choice("template", "Default Project Template", "Standard Delivery", "Agile Sprint"),
  choice("engagement", "Default Engagement Type", "Client Project", "Internal Project"), choice("contract", "Default Contract Type", "MSA + SOW", "MSA", "SOW"),
  text("prefix", "Project ID Prefix", "PRJ"), on("numbering", "Auto Numbering", ""), number("duration", "Default Project Duration (Months)", 6),
  on("assistant", "Enable AI assistant across workspace", ""), on("showFinancials", "Show financial values to all project members", "", false),
  on("pooling", "Enable cross-project resource pooling", ""), on("autoFinancials", "Auto-calculate project financials", ""), on("analytics", "Enable advanced analytics and insights", ""),
];

export const optionsFor = (tab: string): readonly Option[] | undefined =>
  tab === "General" ? GENERAL : SECTIONS[tab]?.flatMap(([, options]) => options);
