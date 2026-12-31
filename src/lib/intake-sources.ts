/** The parts of a client's research that an intake can be built from. */
export const INTAKE_SOURCES = [
  ["overview", "Company overview"],
  ["products", "Products and business model"],
  ["developments", "Recent developments"],
  ["problems", "Likely problems"],
  ["technology", "Technology"],
  ["questions", "Key questions"],
  ["questionnaire", "Questionnaire"],
  ["contacts", "Contacts"],
  ["notes", "Research notes"],
  ["files", "Attached documents"],
] as const;

export type IntakeSource = (typeof INTAKE_SOURCES)[number][0];
