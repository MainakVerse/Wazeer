/* Demo rows behind the Finance, Legal and Settings tabs. A kind is seeded only while it has no rows. */

/** In the order of the project codes: [billed, cost, contract, start, end] */
const PROJECTS = [
  [12600000, 7250000, "MSA + SOW", "2026-10-01", "2027-03-31", "NDA, IP, Data Privacy"],
  [7200000, 4680000, "SOW", "2026-10-15", "2027-04-14", "IP, Confidentiality"],
  [12000000, 9000000, "MSA + SOW", "2026-10-01", "2027-03-31", "Data Protection, IP, SLAs"],
  [5400000, 3240000, "SOW", "2026-10-10", "2027-02-09", "IP, NDA"],
  [3600000, 2280000, "SOW", "2026-10-20", "2027-01-19", "NDA, License"],
  [7500000, 4950000, "MSA", "2026-10-01", "2027-03-31", "Regulatory, Data Residency"],
  [3600000, 2340000, "SOW", "2026-10-05", "2027-01-04", "IP, Content License"],
  [4800000, 3120000, "MSA + SOW", "2026-10-10", "2027-02-09", "NDA, Compliance"],
  [3600000, 2880000, "SOW", "2026-10-01", "2027-01-31", "IP, Privacy, SLAs"],
  [4200000, 2760000, "MSA + SOW", "2026-10-15", "2027-03-14", "NDA, IP, Security"],
];

/** [name, email, role, job title, hourly cost in rupees] */
const TEAM = [
  ["Mainak C.", "mainak@wazeer.example", "Admin", "Solution Architect", 3000],
  ["Priya Nair", "priya@wazeer.example", "Project Owner", "Data Engineer", 2200],
  ["Aman Gupta", "aman@wazeer.example", "Member", "Full Stack Developer", 2000],
  ["Rahul Bose", "rahul@wazeer.example", "Finance", "AI Engineer", 2500],
  ["Sneha Das", "sneha@wazeer.example", "Legal", "Product Designer", 1800],
];

/** [project, action, regulation, owner, due, status] */
const COMPLIANCE = [
  [1, "Record data processing consent", "DPDP Act 2023", "Sneha Das", "2026-11-20", "Done"],
  [2, "Sign confidentiality undertakings", "Contract", "Sneha Das", "2026-10-30", "Done"],
  [3, "Renew DPA", "DPDP Act 2023", "Sneha Das", "2027-01-05", "Open"],
  [4, "Collect seller NDAs", "Contract", "Sneha Das", "2026-11-15", "Done"],
  [5, "Verify open source licences", "IP", "Aman Gupta", "2026-12-10", "Done"],
  [6, "Address compliance", "Data Residency", "Rahul Bose", "2026-12-15", "Open"],
  [7, "Clear content licences", "IP", "Sneha Das", "2026-12-01", "Done"],
  [8, "Review & Renew", "RERA", "Priya Nair", "2027-01-12", "Open"],
  [9, "Publish privacy notice", "DPDP Act 2023", "Sneha Das", "2026-11-25", "Done"],
  [10, "Complete security review", "ISO 27001", "Priya Nair", "2026-12-18", "Done"],
];

const ASSETS = [
  [1, "Tax answer engine source code", "Source Code", "Client", "Assigned"],
  [1, "Tax GPT word mark", "Trademark", "Client", "Filed"],
  [2, "CA Studio workflow modules", "Source Code", "Client", "Assigned"],
  [3, "FINSAGE risk scoring model", "Model", "Shared", "Pending"],
  [4, "Listing assistant prompts", "Copyright", "Client", "Assigned"],
  [5, "Prompt test framework", "Source Code", "Wazeer", "Licensed"],
  [6, "Cost allocation engine", "Source Code", "Shared", "Pending"],
  [7, "Portfolio artwork and copy", "Copyright", "Client", "Assigned"],
  [9, "Course player component", "Source Code", "Wazeer", "Licensed"],
  [10, "Yuktum integration adapters", "Source Code", "Client", "Assigned"],
];

const DISPUTES = [
  [3, "Delayed milestone payment", "Payment", 4800000, "2026-12-20", "2027-01-08", "Open"],
  [6, "Data residency obligation query", "Compliance", 0, "2026-12-16", "2027-01-06", "In Negotiation"],
  [9, "Change request scope disagreement", "Scope", 450000, "2026-11-18", "", "Resolved"],
];

const due = (date, days) => new Date(Date.parse(date) + days * 864e5).toISOString().slice(0, 10);

function rows(ids, names) {
  const all = { member: [], invoice: [], expense: [], resource: [], contract: [], compliance: [], asset: [], dispute: [] };
  const add = (kind, project, data) => all[kind].push([project ? ids[project - 1] : null, data]);
  for (const [title, email, role] of TEAM) add("member", 0, { title, email, role, status: "Active" });

  PROJECTS.forEach(([billed, cost, type, start, end, obligations], i) => {
    const project = i + 1;
    const name = names[i];
    const first = Math.round(billed * 0.6);
    const done = billed >= 3600000 && (project === 7 || project === 8);
    // FINSAGE is at risk: its second invoice is past due.
    const issued = project === 3 ? "2026-11-15" : "2026-12-10";
    add("invoice", project, { number: `INV-26-${project}01`, amount: first, issued: due(start, 15), due: due(start, 45), status: "Paid" });
    add("invoice", project, { number: `INV-26-${project}02`, amount: billed - first, issued, due: due(issued, 30), status: done ? "Paid" : "Sent" });

    // Three people carry about 70% of the cost; expenses carry the rest, so the two add up exactly.
    let spent = 0;
    [0.3, 0.22, 0.18].forEach((share, k) => {
      const [person, , , role, rate] = TEAM[(i + k) % TEAM.length];
      const hours = Math.round((cost * share) / rate);
      spent += hours * rate;
      add("resource", project, { person, role, hours, rate, month: "2026-12-01", status: "Logged" });
    });
    const licences = Math.round(cost * 0.1);
    const travel = Math.round(cost * 0.05);
    add("expense", project, { title: "Cloud and model usage", category: "Cloud", vendor: "AWS India", amount: cost - spent - licences - travel, date: "2026-12-05", status: "Paid" });
    add("expense", project, { title: "Software licences", category: "Software", vendor: "Atlassian", amount: licences, date: "2026-11-12", status: "Paid" });
    add("expense", project, { title: "Client workshop travel", category: "Travel", vendor: "MakeMyTrip", amount: travel, date: "2026-10-22", status: "Approved" });

    add("contract", project, { title: `${name} – ${type}`, type, value: 0, start, end, obligations, status: "Signed" });
  });
  // Work already booked for January on the projects that need the most attention.
  for (const [project, k, hours] of [[1, 0, 160], [3, 3, 200], [6, 1, 180]]) {
    const [person, , , role, rate] = TEAM[k];
    add("resource", project, { person, role, hours, rate, month: "2027-01-01", status: "Planned" });
  }

  add("contract", 3, { title: "FINSAGE – Data Processing Agreement", type: "DPA", value: 0, start: "2026-10-01", end: "2027-01-05", obligations: "Data Protection", status: "Signed" });
  add("contract", 6, { title: "AOIN – Mutual NDA", type: "NDA", value: 0, start: "2026-09-05", end: "2027-09-04", obligations: "Confidentiality", status: "Signed" });

  for (const [project, title, regulation, owner, date, status] of COMPLIANCE) add("compliance", project, { title, regulation, owner, due: date, status });
  for (const [project, title, type, holder, status] of ASSETS) add("asset", project, { title, type, holder, status });
  for (const [project, title, type, amount, raised, next, status] of DISPUTES) add("dispute", project, { title, type, amount, raised, next, status });
  return all;
}

export async function seedRecords(client) {
  const { rows: projects } = await client.query("SELECT id, name, value::float8 AS value FROM projects ORDER BY code LIMIT 10");
  // Without the demo projects only the team is seeded; the other kinds would have no project to hang on.
  const all = rows(projects.map((p) => p.id), projects.map((p) => p.name));
  // A project's main contract carries the project's value.
  all.contract.forEach(([id, data]) => { if (data.type !== "DPA" && data.type !== "NDA") data.value = projects.find((p) => p.id === id)?.value ?? 0; });
  for (const [kind, list] of Object.entries(all)) {
    if (projects.length < 10 && kind !== "member") continue;
    const { rows: seeded } = await client.query("SELECT 1 FROM records WHERE kind = $1 LIMIT 1", [kind]);
    if (seeded.length) continue;
    for (const [project, data] of list) await client.query("INSERT INTO records (kind, project_id, data) VALUES ($1, $2, $3)", [kind, project, data]);
  }
}
