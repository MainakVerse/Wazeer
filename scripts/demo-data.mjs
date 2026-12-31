// Dummy rows for the projects that exist, from Code Analysis to Legal. Every row is tagged `demo`.
// Usage: node --env-file=.env scripts/demo-data.mjs          add
//        node --env-file=.env scripts/demo-data.mjs --remove  take it all away again
import pg from "pg";

const url = process.env.DATABASE_URL?.replace("sslmode=require", "sslmode=verify-full");
if (!url) throw new Error("DATABASE_URL is not set");

const day = (offset) => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);
const line = (item, qty, unit, rate) => ({ item, qty, unit, rate });
const total = (lines) => lines.reduce((t, l) => t + l.qty * l.rate, 0);

const TEAM = [
  ["Priya Nair", "priya.demo@wazeer.example", "Project Owner", "Data Engineer", 2200],
  ["Aman Gupta", "aman.demo@wazeer.example", "Member", "Full Stack Developer", 2000],
  ["Rahul Bose", "rahul.demo@wazeer.example", "Finance", "AI Engineer", 2500],
  ["Sneha Das", "sneha.demo@wazeer.example", "Legal", "Product Designer", 1800],
];

/** [value used only where a project has none] */
const VALUES = [12000000, 7200000, 5400000, 4800000, 3600000];

function rows(project, n, value) {
  const out = [];
  const add = (kind, data) => out.push([kind, { ...data, demo: true }]);
  const scale = value / 12000000;
  const n2 = (x) => Math.round((x * scale) / 100) * 100;
  const code = project.code.replace("PRJ-", "");

  // Finance
  [[1, "Discovery and design milestone", 0.25, -75, -45, "Paid"], [2, "Sprint 1–3 delivery milestone", 0.2, -50, -20, "Sent"], [3, "Sprint 4–5 delivery milestone", 0.15, -10, 20, "Sent"], [4, "Go-live milestone", 0.2, 45, 75, "Draft"]].forEach(([no, what, share, issued, due, status]) => {
    const amount = Math.round(value * share);
    const lines = [line("Solution architect", 40, "hours", 3000), line("Engineering team", 1, "lot", Math.round(amount * 0.7)), line(what, 1, "lot", amount - 120000 - Math.round(amount * 0.7))];
    add("invoice", { number: `INV-26-${code}-${no}`, amount, issued: day(issued), due: day(due), status, lines });
  });
  [
    ["Cloud hosting and databases", "Cloud", "AWS India", [line("Compute instances", 3, "months", n2(42000)), line("Managed Postgres", 3, "months", n2(18000)), line("Storage and backup", 3, "months", n2(6000))], -40, "Paid"],
    ["AI model usage", "Cloud", "OpenAI", [line("Input tokens (million)", 120, "M tokens", 65), line("Output tokens (million)", 30, "M tokens", 420)], -22, "Paid"],
    ["Software licences", "Software", "Atlassian", [line("Jira seats", 8, "seat-months", 720), line("Confluence seats", 8, "seat-months", 520), line("GitHub Team", 8, "seat-months", 340)], -35, "Paid"],
    ["Client workshop travel", "Travel", "MakeMyTrip", [line("Return airfare", 2, "tickets", 11500), line("Hotel", 4, "nights", 5200), line("Local travel and meals", 4, "days", 1800)], -18, "Approved"],
    ["Independent security test", "Subcontractor", "SecureLayer Labs", [line("Web and API penetration test", 1, "lot", n2(180000)), line("Retest", 1, "lot", n2(30000))], -6, "Pending"],
  ].forEach(([title, category, vendor, base, when, status]) => {
    const net = total(base);
    add("expense", { title, category, vendor, amount: Math.round(net * 1.18), date: day(when), status, lines: base });
  });
  TEAM.forEach(([person, , , role, rate], i) => {
    add("resource", { person, role, hours: Math.round(n2(220000 + i * 30000) / rate), rate, month: day(-30).slice(0, 8) + "01", status: "Logged" });
    if (i < 2) add("resource", { person, role, hours: 120, rate, month: day(20).slice(0, 8) + "01", status: "Planned" });
  });
  const budget = [
    ["Discovery", "Workshops and requirements", "People", "160", "hours", "2500"],
    ["Design", "UX and solution architecture", "People", "=8*25", "hours", "2600"],
    ["Build", "Backend and integrations", "People", "900", "hours", "2200"],
    ["Build", "Web application", "People", "700", "hours", "2000"],
    ["Build", "AI features and evaluation", "People", "320", "hours", "2500"],
    ["Test", "QA and user acceptance", "People", "300", "hours", "1600"],
    ["Run", "Cloud and model usage", "Cloud", "8", "months", String(n2(90000) || 40000)],
    ["Run", "Licences and tools", "Software", "8", "months", "15000"],
    ["Run", "Travel", "Travel", "1", "lot", "90000"],
  ].map(([phase, item, category, qty, unit, rate]) => ({ phase, item, category, qty, unit, rate }));
  add("budget", { title: `${project.name} – baseline budget`, scope: `${project.name} for ${project.client}: discovery, design, build, testing and eight months of run, with web application, integrations and AI features.`, lines: budget, contingency: 10, overhead: 12, margin: 25, gst: 18 });

  // Legal
  add("contract", { title: `${project.name} – MSA + SOW`, type: "MSA + SOW", value, start: day(-90), end: day(150), obligations: "NDA, IP, Data Privacy, SLAs", status: "Signed" });
  add("contract", { title: "Mutual NDA", type: "NDA", value: 0, start: day(-120), end: day(245), obligations: "Confidentiality", status: "Signed" });
  add("contract", { title: "Data Processing Agreement", type: "DPA", value: 0, start: day(-90), end: day(20 + n), obligations: "Data Protection", status: "Signed" });
  [["Record data processing consent", "DPDP Act 2023", "Sneha Das", -30, "Done"], ["Sign confidentiality undertakings", "Contract", "Sneha Das", -60, "Done"], ["Renew data processing agreement", "DPDP Act 2023", "Sneha Das", 18, "Open"], ["Verify open source licences", "IP", "Aman Gupta", 45, "Open"], ["Complete security review", "ISO 27001", "Priya Nair", n ? -5 : 60, "Open"]]
    .forEach(([title, regulation, owner, due, status]) => add("compliance", { title, regulation, owner, due: day(due), status }));
  [["Application source code", "Source Code", "Client", "Assigned"], ["Domain model and prompts", "Model", "Shared", "Pending"], ["Product word mark", "Trademark", "Client", "Filed"], ["Integration adapters", "Source Code", "Wazeer", "Licensed"]]
    .forEach(([title, type, holder, status]) => add("asset", { title, type, holder, status }));
  add("dispute", { title: "Delayed milestone payment", type: "Payment", amount: Math.round(value * 0.2), raised: day(-12), next: day(10), status: "Open" });
  add("dispute", { title: "Change request scope disagreement", type: "Scope", amount: n2(450000), raised: day(-55), next: "", status: "Resolved" });

  // Engineering
  const slug = project.name.split(" ")[0].toLowerCase().replace(/[^a-z0-9]/g, "") || "app";
  [["web", "main", "Full Scan", 1, 6, 14, 82, -2, "Completed"], ["api", "main", "Full Scan", 2, 9, 11, 76, -4, "Completed"], ["worker", "release/1.2", "Incremental", 0, 3, 7, 91, -1, "In Progress"], ["infra", "main", "Incremental", 0, 4, 5, 88, -9, "On Hold"]]
    .forEach(([repo, branch, scan, critical, medium, low, score, when, status]) => add("codeScan", { title: `${slug}-${repo}`, branch, scan, critical, medium, low, score, date: day(when), status }));
  [["SQL built by string concatenation in search", "Critical", "SAST", "api/search.ts", "CWE-89", 3, "Open"], ["Outdated JWT library with signature bypass", "High", "Dependency", "package.json", "CVE-2022-23529", 8, "In Progress"], ["API key committed to repository", "Critical", "Secret Scan", "worker/config.ts", "CWE-798", -2, "Resolved"], ["Storage bucket allows public listing", "High", "IaC Scan", "infra/storage.tf", "CWE-732", 6, "Open"], ["Missing Content-Security-Policy header", "Medium", "Configuration", "web/next.config.ts", "CWE-693", 14, "Open"], ["Session cookie without SameSite", "Medium", "Configuration", "api/session.ts", "CWE-1275", 12, "In Progress"], ["Verbose error messages", "Low", "SAST", "api/errors.ts", "CWE-209", 30, "Open"], ["Prototype pollution in merge utility", "Low", "Dependency", "package-lock.json", "CVE-2020-8203", -10, "Resolved"]]
    .forEach(([title, severity, type, file, cve, due, status]) => add("finding", { title, severity, type, file, cve, due: day(due), status }));
  [["Auth API", "API", 120, 260, 180, 0.12, 99.98, "Healthy"], ["Search service", "Service", 340, 910, 95, 0.8, 99.71, "At Risk"], ["Report generator", "Service", 1250, 3100, 12, 2.4, 98.9, "Degraded"], ["Payment integration", "Integration", 410, 780, 22, 0.35, 99.9, "Healthy"], ["Web frontend", "Frontend", 180, 420, 240, 0.05, 99.99, "Healthy"], ["Postgres cluster", "Infrastructure", 28, 85, 620, 0.02, 99.99, "Healthy"]]
    .forEach(([title, type, response, p95, throughput, errors, availability, status], i) => add("component", { title, type, response, p95, throughput, errors, availability, date: day(-i - 1), status }));
  [["web", "v1.8.0", "Production", 6.4, -2, "Success"], ["api", "v2.3.1", "Production", 8.1, -3, "Success"], ["api", "v2.4.0", "Staging", 7.6, -1, "Success"], ["worker", "v1.2.0", "Staging", 5.2, -1, "Failed"], ["worker", "v1.2.1", "Development", 4.9, 0, "In Progress"], ["web", "v1.9.0", "Development", 5.8, 0, "Success"], ["infra", "v0.9.3", "Production", 11.2, -12, "Success"], ["api", "v2.3.0", "Production", 9.4, -20, "Failed"]]
    .forEach(([service, version, environment, minutes, when, status]) => add("deployment", { title: `${slug}-${service}`, version, environment, minutes, date: day(when), status }));
  return out;
}

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query("BEGIN");
  if (process.argv.includes("--remove")) {
    // A project value set here is put back only if nobody has changed it since.
    const { rows: values } = await client.query("SELECT project_id, data FROM records WHERE kind = 'demoValue'");
    for (const v of values) await client.query("UPDATE projects SET value = 0 WHERE id = $1 AND value = $2", [v.project_id, v.data.value]);
    const gone = await client.query("DELETE FROM records WHERE data->>'demo' = 'true'");
    console.log(`Removed ${gone.rowCount} demo rows.`);
  } else {
    const insert = (kind, project, data) => client.query("INSERT INTO records (kind, project_id, data) VALUES ($1, $2, $3)", [kind, project, JSON.stringify(data)]);
    for (const [title, email, role] of TEAM) {
      const { rows: found } = await client.query("SELECT 1 FROM records WHERE kind = 'member' AND data->>'title' = $1", [title]);
      if (!found.length) await insert("member", null, { title, email, role, status: "Active", demo: true });
    }
    const { rows: projects } = await client.query("SELECT p.id, p.code, p.name, p.value::float8 AS value, c.name AS client FROM projects p JOIN clients c ON c.id = p.client_id ORDER BY p.code");
    let added = 0;
    for (const [n, project] of projects.entries()) {
      const { rows: done } = await client.query("SELECT 1 FROM records WHERE project_id = $1 AND data->>'demo' = 'true' LIMIT 1", [project.id]);
      if (done.length) continue;
      const value = project.value || VALUES[n % VALUES.length];
      if (!project.value) {
        await client.query("UPDATE projects SET value = $2 WHERE id = $1", [project.id, value]);
        await insert("demoValue", project.id, { value, demo: true });
      }
      for (const [kind, data] of rows(project, n, value)) { await insert(kind, project.id, data); added++; }
    }
    console.log(`Added ${added} demo rows to ${projects.length} projects.`);
  }
  await client.query("COMMIT");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
