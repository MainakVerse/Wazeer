"use client";

import { createContext, useContext } from "react";

/* Sample portfolio. Every figure on the dashboard is derived from these 24 engagements. */

export const STAGES = ["Intake", "Plan", "Build", "Test", "Deploy", "Renewal"] as const;
export const REGIONS = ["West", "North", "South", "East", "Central"] as const;
export type Stage = (typeof STAGES)[number];
export type Region = (typeof REGIONS)[number];

// [name, stage, region, agreed ₹, spend ₹, forecast margin % (null: no estimate yet), risks]
// Risks are Delivery, Cost, Security, Quality, Resource: h high, m medium, o medium-high, l low, p fairly low.
const RAW: [string, Stage, Region, number, number, number | null, string][] = [
  ["Alpha Infra", "Build", "West", 5000000, 4200000, 18, "mhpmh"],
  ["Bharat Retail", "Plan", "North", 4000000, 2850000, 22.5, "lmmom"],
  ["Crest Logistics", "Build", "South", 4500000, 4920000, -4.2, "plmmm"],
  ["Delta EduTech", "Test", "East", 3000000, 1800000, 26.8, "mppmh"],
  ["EverGreen Foods", "Deploy", "West", 2400000, 2400000, null, "mhmlm"],
  ["Indus Group", "Renewal", "North", 1800000, 1260000, 21, "lmpmm"],
  ["Bharat Tech", "Renewal", "West", 1600000, 1230000, 17.5, "plmlm"],
  ["Urban Retail", "Deploy", "South", 2200000, 1610000, 19, "mmlpm"],
  ["HealthFirst", "Test", "Central", 1200000, 700000, 24, "lplmp"],
  ["Nimbus Health", "Intake", "West", 2000000, 240000, 28, "mlpml"],
  ["Kaveri Agro", "Intake", "South", 1500000, 150000, 25, "lpmpl"],
  ["Orbit Finserv", "Intake", "North", 1400000, 210000, 23, "mpmlm"],
  ["Sahyadri Motors", "Intake", "East", 2500000, 300000, 20, "hmpmm"],
  ["Lotus Hotels", "Plan", "West", 1000000, 380000, 21.5, "lmlpm"],
  ["Vindhya Power", "Plan", "Central", 1700000, 560000, 16, "mhmmp"],
  ["Ganga Textiles", "Plan", "East", 1300000, 470000, 18.5, "pmlml"],
  ["Malabar Marine", "Plan", "South", 1900000, 690000, 22, "lpmmm"],
  ["Aravali Cements", "Build", "North", 1100000, 720000, 14, "hmmph"],
  ["Coral Media", "Build", "West", 2100000, 1390000, 19.5, "mplmm"],
  ["Deccan Pharma", "Build", "South", 1200000, 830000, 23.5, "lmpll"],
  ["Trident Steel", "Build", "East", 1600000, 1150000, 12, "mhmhm"],
  ["Meridian Air", "Build", "Central", 1400000, 900000, 17, "pmmpm"],
  ["Zenith Telecom", "Test", "West", 1300000, 1090000, 15, "ompmo"],
  ["Saffron Realty", "Test", "North", 975000, 700000, 20.5, "lmlpp"],
];

/** Offsets that average to zero over the portfolio, so the unfiltered charts match the design. */
function spread(step: number, span: number) {
  const raw = RAW.map((_, i) => ((i * step + 3) % span) - span / 2);
  const mean = raw.reduce((a, b) => a + b, 0) / raw.length;
  return raw.map((v) => v - mean);
}

const DELIVERY = spread(7, 13);
const QUALITY = spread(5, 11);
const BUDGET = spread(11, 17);
const ON_TIME = spread(9, 19);
const INTAKE = spread(4, 9);
const RADAR = [3, 5, 7, 9, 11, 13, 6].map((step) => spread(step, 23));

export const ENGAGEMENTS = RAW.map(([name, stage, region, agreed, spend, margin, risks], i) => ({
  name, stage, region, agreed, spend, margin, risks,
  delivery: DELIVERY[i],
  quality: QUALITY[i],
  budget: BUDGET[i],
  onTime: 81.8 + ON_TIME[i],
  intake: 12 + INTAKE[i],
  radar: RADAR.map((metric) => metric[i]),
}));
export type Engagement = (typeof ENGAGEMENTS)[number];

/* ---------- Cross-filter ---------- */

export type Filter = { stage: Stage | null; region: Region | null; name: string | null };
export const NO_FILTER: Filter = { stage: null, region: null, name: null };

export const Filters = createContext<{ filter: Filter; setFilter: (next: Filter) => void }>({
  filter: NO_FILTER,
  setFilter: () => {},
});

export function useFilters() {
  const { filter, setFilter } = useContext(Filters);
  return {
    filter,
    /** Selecting the current value again clears it. */
    toggle: <K extends keyof Filter>(key: K, value: Filter[K]) =>
      setFilter({ ...filter, [key]: filter[key] === value ? null : value }),
    clear: () => setFilter(NO_FILTER),
    active: Boolean(filter.stage || filter.region || filter.name),
  };
}

/** Engagements passing every filter except `omit`, so a chart can still offer its own other choices. */
export function select(filter: Filter, omit?: keyof Filter) {
  return ENGAGEMENTS.filter((e) =>
    (["stage", "region", "name"] as const).every((key) => key === omit || !filter[key] || e[key] === filter[key]),
  );
}

export const sum = (list: Engagement[], of: (e: Engagement) => number) => list.reduce((total, e) => total + of(e), 0);
export const mean = (list: Engagement[], of: (e: Engagement) => number) => (list.length ? sum(list, of) / list.length : 0);
export const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;
