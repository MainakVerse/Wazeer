/*
 * Starting formats for legal and tender documents under Indian law. They are drafts for counsel to review, not advice.
 * {{name}} is filled from the drafting form; what is left empty stays as a [square bracket] blank.
 */
export type Template = { id: string; category: string; name: string; body: string };

export const FIELDS = [
  ["firm", "Our entity"], ["firmAddress", "Our address"], ["client", "Other party"], ["clientAddress", "Their address"],
  ["project", "Project / subject"], ["value", "Value (₹)"], ["date", "Date"], ["start", "Start"], ["end", "End"], ["city", "City (jurisdiction)"], ["signatory", "Our signatory"],
] as const;

export type Values = Partial<Record<(typeof FIELDS)[number][0], string>>;

export const fill = (body: string, values: Values) =>
  body.replace(/\{\{(\w+)\}\}/g, (_, key: keyof Values) => values[key]?.trim() || `[${FIELDS.find((f) => f[0] === key)?.[1] ?? key}]`);

const parties = (a: string, b: string) => `This {{title}} is made on {{date}} at {{city}} BETWEEN
(1) {{firm}}, having its office at {{firmAddress}} ("${a}"); AND
(2) {{client}}, having its office at {{clientAddress}} ("${b}").`;

const sign = `IN WITNESS WHEREOF the Parties have signed on the date above.

For {{firm}}                                For {{client}}
Name: {{signatory}}                         Name: [Name]
Designation: [Designation]                  Designation: [Designation]

Witness 1: [Name, address, signature]
Witness 2: [Name, address, signature]`;

const law = `GOVERNING LAW AND DISPUTES
This document is governed by the laws of India. The Parties shall first try to settle any dispute by negotiation within 30 days. Failing that, it shall be referred to a sole arbitrator under the Arbitration and Conciliation Act, 1996. The seat of arbitration is {{city}}, the language English, and the courts at {{city}} have exclusive jurisdiction.`;

const general = `GENERAL
Neither Party is liable for delay caused by events beyond its reasonable control. Notices shall be in writing to the addresses above. Amendments are valid only in writing signed by both Parties. If any provision is unenforceable, the rest continues in force. This document is the entire agreement on its subject. Stamp duty is payable as applicable in the State of execution.`;

/** Numbered clauses between an opening and the closing blocks. */
function agreement(id: string, category: string, name: string, roles: [string, string], clauses: [string, string][]): Template {
  const body = clauses.map(([heading, text], i) => `${i + 1}. ${heading.toUpperCase()}\n${text}`).join("\n\n");
  return { id, category, name, body: `${name.toUpperCase()}\n\n${parties(...roles).replace("{{title}}", name)}\n\n${body}\n\n${law}\n\n${general}\n\n${sign}` };
}

/** A letter or notice from us to them. */
function letter(id: string, category: string, name: string, subject: string, paragraphs: string): Template {
  return { id, category, name, body: `Date: {{date}}\n\nTo,\n{{client}}\n{{clientAddress}}\n\nSubject: ${subject}\n\nDear Sir/Madam,\n\n${paragraphs}\n\nYours faithfully,\nFor {{firm}}\n\n{{signatory}}\n[Designation]` };
}

/** A document of headed parts, such as a tender. */
function sections(id: string, category: string, name: string, intro: string, parts: [string, string][]): Template {
  return { id, category, name, body: `${name.toUpperCase()}\n\n${intro}\n\n${parts.map(([h, t], i) => `${i + 1}. ${h.toUpperCase()}\n${t}`).join("\n\n")}\n\nIssued by: {{signatory}}, {{firm}}\nDate: {{date}}   Place: {{city}}` };
}

const CONFIDENTIAL: [string, string] = ["Confidentiality", "Each Party shall keep the other's non-public information confidential, use it only for this purpose, and protect it with reasonable care, for 3 years after termination. This does not cover information that is public, already known, independently developed, or required to be disclosed by law."];
const DATA: [string, string] = ["Data protection", "Each Party shall comply with the Digital Personal Data Protection Act, 2023 and the rules under it, and the Information Technology Act, 2000."];
const LIABILITY: [string, string] = ["Limitation of liability", "Neither Party is liable for indirect or consequential loss. Total liability is limited to the fees paid in the 12 months before the claim, except for breach of confidentiality, infringement of intellectual property, fraud or wilful misconduct."];
const TERMINATE: [string, string] = ["Term and termination", "This runs from {{start}} to {{end}}. Either Party may terminate on 30 days' written notice, or at once for a material breach not cured within 15 days of notice. Fees for work done up to termination remain payable."];

export const TEMPLATES: Template[] = [
  agreement("msa", "Agreements", "Master Services Agreement", ["Service Provider", "Client"], [
    ["Services", "The Service Provider shall perform software and consulting services described in statements of work signed under this Agreement. A statement of work prevails over this Agreement only where it says so."],
    ["Fees and payment", "Fees are as stated in each statement of work, exclusive of GST. Invoices are payable within 30 days. Overdue sums carry interest at 1.5% a month. TDS shall be deducted as the law requires and certificates furnished."],
    ["Intellectual property", "On full payment, rights in deliverables made for the Client vest in the Client by assignment. The Service Provider keeps its pre-existing tools and know-how and grants a perpetual, non-exclusive licence to use them within the deliverables."],
    ["Warranties", "Services shall be performed with reasonable skill and care. Defects notified within 90 days of delivery shall be corrected at no charge."],
    CONFIDENTIAL, DATA, LIABILITY, TERMINATE,
  ]),
  agreement("sow", "Agreements", "Statement of Work", ["Service Provider", "Client"], [
    ["Project", "{{project}}, under the Master Services Agreement between the Parties."],
    ["Scope and deliverables", "[List deliverables]\nOut of scope: [List exclusions]"],
    ["Timeline and milestones", "From {{start}} to {{end}}.\n[Milestone – date – % of fee]"],
    ["Fees", "₹ {{value}} exclusive of GST, billed against accepted milestones and payable within 30 days."],
    ["Acceptance", "The Client shall accept or reject a deliverable with written reasons within 10 working days, after which it is taken as accepted."],
    ["Dependencies and assumptions", "[Access, data, approvals and people the Client shall provide]"],
    ["Change control", "Changes to scope, time or fee take effect only by a written change request signed by both Parties."],
  ]),
  agreement("nda", "Agreements", "Mutual Non-Disclosure Agreement", ["Party A", "Party B"], [
    ["Purpose", "To evaluate and discuss {{project}}."], CONFIDENTIAL,
    ["Return of information", "On request, each Party shall return or destroy the other's information and confirm in writing."],
    ["No licence or commitment", "No intellectual property right is granted and neither Party is bound to any further transaction."],
    ["Term", "From {{start}} to {{end}}; duties of confidence continue for 3 years after."],
    ["Remedies", "A breach may cause harm that money cannot repair; the other Party may seek injunctive relief."],
  ]),
  agreement("dpa", "Privacy", "Data Processing Agreement", ["Data Processor", "Data Fiduciary"], [
    ["Subject matter", "Processing of personal data for {{project}}, from {{start}} to {{end}}."],
    ["Instructions", "The Processor processes personal data only on the Fiduciary's documented instructions and for no other purpose."],
    ["Security", "The Processor shall keep reasonable security safeguards: access control, encryption in transit and at rest, logging and backups."],
    ["Breach notice", "The Processor shall notify the Fiduciary within 24 hours of becoming aware of a personal data breach, and help with notices to the Data Protection Board and data principals. Incidents reportable to CERT-In shall be reported within 6 hours."],
    ["Sub-processors", "No sub-processor without prior written consent, and only on the same terms."],
    ["Rights and audit", "The Processor shall help answer requests of data principals and allow audits on reasonable notice."],
    ["Deletion", "On termination the data is returned or deleted, unless the law requires it to be kept."],
    DATA,
  ]),
  { id: "privacy", category: "Privacy", name: "Privacy Notice", body: `PRIVACY NOTICE – {{project}}
Effective {{date}}

{{firm}}, {{firmAddress}}, is the Data Fiduciary for this service.

1. WHAT WE COLLECT
[Name, contact details, account and usage data]

2. WHY WE USE IT
To provide the service, secure it, meet legal duties and, with your consent, [other purposes].

3. CONSENT AND WITHDRAWAL
You may withdraw consent at any time, as easily as you gave it.

4. SHARING
With processors under contract and with authorities where the law requires. We do not sell personal data.

5. RETENTION
Only as long as the purpose or the law requires.

6. YOUR RIGHTS
To access, correct and erase your data, to nominate, and to have grievances redressed under the Digital Personal Data Protection Act, 2023. You may complain to the Data Protection Board of India after using our grievance process.

7. GRIEVANCE OFFICER
{{signatory}}, [email], {{firmAddress}}.` },
  agreement("subcontract", "Agreements", "Subcontractor Agreement", ["Contractor", "Subcontractor"], [
    ["Work", "The Subcontractor shall perform the part of {{project}} set out in Schedule A, to the Contractor's standards and timelines."],
    ["Fees", "₹ {{value}} exclusive of GST, payable within 30 days of an accepted invoice."],
    ["Intellectual property", "All work product is assigned to the Contractor on creation."],
    ["Non-solicitation", "Neither Party shall solicit the other's staff engaged on this work for 12 months after it ends."],
    CONFIDENTIAL, DATA, LIABILITY, TERMINATE,
  ]),
  agreement("license", "IP", "Software Licence Agreement", ["Licensor", "Licensee"], [
    ["Grant", "A non-exclusive, non-transferable licence to use {{project}} for the Licensee's internal business from {{start}} to {{end}}."],
    ["Fee", "₹ {{value}} exclusive of GST."],
    ["Restrictions", "No copying beyond backups, reverse engineering, sub-licensing or resale, except as the law permits."],
    ["Ownership", "All rights not expressly granted remain with the Licensor."],
    ["Support", "[Support hours and response times]"], CONFIDENTIAL, LIABILITY, TERMINATE,
  ]),
  agreement("assignment", "IP", "IP Assignment Deed", ["Assignor", "Assignee"], [
    ["Assignment", "The Assignor assigns to the Assignee, absolutely and worldwide, for the full term of protection, all right, title and interest in the works created for {{project}}, including source code, documents, designs and models. For section 19 of the Copyright Act, 1957, this assignment does not lapse for non-use."],
    ["Consideration", "₹ {{value}}, receipt of which is acknowledged."],
    ["Moral rights and further acts", "The Assignor shall procure waivers to the extent the law permits and sign any further papers needed to register the rights."],
    ["Warranty", "The works are original, or properly licensed, and do not infringe third party rights."],
  ]),
  agreement("sla", "Agreements", "Service Level Agreement", ["Service Provider", "Client"], [
    ["Service", "Operation and support of {{project}} from {{start}} to {{end}}."],
    ["Availability", "99.5% each month, excluding planned maintenance notified 48 hours ahead."],
    ["Response and resolution", "Severity 1: 1 hour / 8 hours. Severity 2: 4 hours / 2 working days. Severity 3: 1 working day / next release."],
    ["Service credits", "5% of the monthly fee for each 0.5% below the availability target, up to 20%."],
    ["Reporting", "A monthly report of availability, incidents and actions."],
  ]),
  sections("rfp", "Tendering", "Request for Proposal", "{{firm}} invites sealed proposals for {{project}}.", [
    ["Key dates", "Issue: {{date}}\nPre-bid queries by: [date]\nSubmission by: {{end}}, 17:00 IST\nTechnical bid opening: [date]"],
    ["Scope of work", "[Functional and technical scope, deliverables, locations]"],
    ["Eligibility", "Registered Indian entity; 3 years of similar work; average turnover of at least ₹ [amount]; not blacklisted; valid PAN and GSTIN."],
    ["Bid submission", "Two-packet system: technical bid and financial bid, separately. Bids remain valid for 90 days."],
    ["Earnest money", "EMD of ₹ [amount] by demand draft or bank guarantee. MSEs are exempt as per the Public Procurement Policy."],
    ["Evaluation", "Quality and Cost Based Selection: technical 70, financial 30. Technical qualifying mark 70."],
    ["Payment terms", "Against accepted milestones, within 30 days of invoice."],
    ["Rights reserved", "{{firm}} may accept or reject any or all bids without assigning reasons."],
  ]),
  sections("nit", "Tendering", "Notice Inviting Tender", "Tender No. [number]. {{firm}} invites online tenders for {{project}}.", [
    ["Estimated cost", "₹ {{value}} exclusive of GST"], ["Completion period", "{{start}} to {{end}}"],
    ["Earnest money deposit", "₹ [2% of estimated cost]"], ["Tender fee", "₹ [amount], non-refundable"],
    ["Last date of submission", "[date and time]"], ["Opening of bids", "[date and time], at {{city}}"],
    ["Contact", "{{signatory}}, {{firmAddress}}"],
  ]),
  sections("technical-bid", "Tendering", "Technical Bid", "Response of {{firm}} to the tender of {{client}} for {{project}}.", [
    ["Covering letter", "We have read the tender documents and accept their terms without deviation except as listed below."],
    ["Company profile", "[Constitution, registration, PAN, GSTIN, turnover for 3 years]"],
    ["Similar experience", "[Client – work – value – year]"],
    ["Understanding and approach", "[Our understanding, solution and methodology]"],
    ["Work plan", "[Phases, milestones and timeline from {{start}} to {{end}}]"],
    ["Team", "[Role – name – qualification – years]"],
    ["Deviations", "[Nil / list]"], ["Enclosures", "Certificates, EMD proof, power of attorney, audited accounts."],
  ]),
  sections("financial-bid", "Tendering", "Financial Bid", "Price bid of {{firm}} for {{project}}, submitted to {{client}}.", [
    ["Price schedule", "Item – Quantity – Rate (₹) – Amount (₹)\n[items]\nTotal before GST: ₹ {{value}}\nGST @ 18%: ₹ [amount]\nGrand total: ₹ [amount] (Rupees [in words] only)"],
    ["Validity", "90 days from the bid due date."], ["Payment schedule", "[Milestone – %]"],
    ["Declaration", "The prices are firm and arrived at independently, without consultation with any other bidder."],
  ]),
  letter("bid-security", "Tendering", "Bid Security Declaration", "Bid security declaration for {{project}}", "We declare that if we withdraw or modify our bid during its validity, or, being awarded the contract, fail to sign it or to furnish the performance security, we may be suspended from bidding with you for [period]."),
  letter("loa", "Tendering", "Letter of Award", "Award of work for {{project}}", "We are pleased to accept your proposal and award you the above work for ₹ {{value}} exclusive of GST, to run from {{start}} to {{end}}.\n\nPlease return a signed copy of this letter within 7 days, furnish a performance security of [3–5]% and sign the agreement within 15 days."),
  letter("no-blacklisting", "Tendering", "Non-Blacklisting Undertaking", "Undertaking for {{project}}", "We confirm that {{firm}} is not blacklisted or debarred by any Central or State Government department, public sector undertaking or autonomous body as on the date of this letter."),
  letter("payment-reminder", "Notices", "Payment Reminder", "Outstanding payment for {{project}}", "Our records show ₹ {{value}} outstanding against invoice [number] dated [date], due on {{end}}. We request payment within 7 days. If it has been paid, please share the reference."),
  letter("legal-notice", "Notices", "Legal Notice for Recovery of Dues", "Legal notice for recovery of ₹ {{value}} – {{project}}", "Under instructions, we state that:\n1. You engaged us for {{project}} and the services were delivered and accepted.\n2. Despite invoices and reminders, ₹ {{value}} remains unpaid.\n\nYou are called upon to pay the sum with interest at [rate]% within 15 days of receipt, failing which we shall start arbitration or other proceedings at your risk as to costs. This is without prejudice to our other rights and remedies, including under the MSMED Act, 2006 where applicable."),
  letter("termination", "Notices", "Termination Notice", "Notice of termination – {{project}}", "We give notice to terminate our agreement for {{project}} under clause [number], with effect from {{end}}, for the following reason: [reason]. Please settle outstanding dues and return our confidential information. Rights accrued before termination are unaffected."),
  letter("change-request", "Notices", "Change Request Letter", "Change request – {{project}}", "The following change is proposed: [description]. Its effect on scope is [detail], on schedule [detail], and on fee ₹ {{value}} exclusive of GST. Please confirm approval by signing and returning a copy."),
  letter("work-order", "Corporate", "Work Order", "Work order for {{project}}", "Please carry out the work described below: [scope].\nValue: ₹ {{value}} plus GST. Period: {{start}} to {{end}}. Payment: within 30 days of accepted invoice. Please acknowledge acceptance."),
  { id: "board-resolution", category: "Corporate", name: "Board Resolution", body: `CERTIFIED TRUE COPY OF THE RESOLUTION PASSED BY THE BOARD OF DIRECTORS OF {{firm}} AT ITS MEETING HELD ON {{date}} AT {{firmAddress}}

"RESOLVED THAT the Company do enter into an agreement with {{client}} for {{project}} for a value of ₹ {{value}}.

RESOLVED FURTHER THAT {{signatory}}, [designation], be and is hereby authorised to negotiate, sign and execute the agreement, bid and all related documents, and to do all acts necessary to give effect to this resolution."

For {{firm}}
[Director / Company Secretary]
DIN: [number]` },
  { id: "poa", category: "Corporate", name: "Power of Attorney for Bidding", body: `POWER OF ATTORNEY

Know all men by these presents that {{firm}}, having its office at {{firmAddress}}, does hereby appoint {{signatory}} as its attorney to sign and submit the bid for {{project}} to {{client}}, attend pre-bid meetings, give clarifications and sign the contract if awarded.

All acts lawfully done under this power shall bind the company. To be executed on stamp paper of the value applicable in {{city}} and notarised.

Dated {{date}} at {{city}}.

For {{firm}}                  Accepted:
[Director]                    {{signatory}}` },
  agreement("employment", "HR", "Employment Agreement", ["Employer", "Employee"], [
    ["Appointment", "The Employee is appointed as [designation] from {{start}}, at {{city}}, on probation for 6 months."],
    ["Remuneration", "₹ {{value}} a year, subject to statutory deductions, with PF, gratuity and other benefits as the law requires."],
    ["Duties and leave", "As assigned, and leave as per company policy and the applicable Shops and Establishments Act."],
    ["Intellectual property", "All work made in the course of employment belongs to the Employer."],
    CONFIDENTIAL,
    ["Termination", "After probation, either side may end the employment on [60] days' notice or pay in lieu."],
  ]),
  agreement("consultant", "HR", "Consultancy Agreement", ["Company", "Consultant"], [
    ["Engagement", "The Consultant provides services for {{project}} as an independent contractor, not an employee, from {{start}} to {{end}}."],
    ["Fee", "₹ {{value}}, payable monthly against invoice, less TDS."],
    ["Intellectual property", "All work product is assigned to the Company."],
    CONFIDENTIAL, TERMINATE,
  ]),
];
