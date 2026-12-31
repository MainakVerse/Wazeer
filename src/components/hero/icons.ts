import { createLucideIcon } from "lucide-react";

/* Glyphs from the mockup that lucide does not ship. */
export const HexTrend = createLucideIcon("hex-trend", [
  ["path", { d: "M20 11V8l-8-5-8 5v9l8 4 8-4", key: "a" }],
  ["path", { d: "m8 15 3-3 2 2 5-5", key: "b" }],
]);
export const Nodes = createLucideIcon("nodes", [
  ["circle", { cx: "5", cy: "6", r: "2.5", key: "a" }],
  ["circle", { cx: "19", cy: "6", r: "2.5", key: "b" }],
  ["circle", { cx: "5", cy: "18", r: "2.5", key: "c" }],
  ["circle", { cx: "19", cy: "18", r: "2.5", key: "d" }],
  ["path", { d: "m7 7.5 10 9M17 7.5l-10 9", key: "e" }],
]);
export const Bars = createLucideIcon("bars", [
  ["rect", { x: "3", y: "13", width: "5", height: "8", rx: "1", key: "a" }],
  ["rect", { x: "9.5", y: "8", width: "5", height: "13", rx: "1", key: "b" }],
  ["rect", { x: "16", y: "3", width: "5", height: "18", rx: "1", key: "c" }],
]);
export const JiraDiamond = createLucideIcon("jira-diamond", [
  ["path", { d: "M12 1.5 22.5 12 12 22.5 1.5 12ZM12 8.5 8.5 12l3.5 3.5 3.5-3.5Z", fill: "#1868db", fillRule: "evenodd", stroke: "none", key: "a" }],
]);
