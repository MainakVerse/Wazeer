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
