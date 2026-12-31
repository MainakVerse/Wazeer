import { createLucideIcon } from "lucide-react";

/** The three-unit server stack of the mockups; lucide's own has two. */
export const ServerStack = createLucideIcon("server-stack", [2, 9, 16].flatMap((y) => [
  ["rect", { x: "3", y: String(y), width: "18", height: "6", rx: "2", key: `unit-${y}` }],
  ["path", { d: `M7 ${y + 3}h.01M17 ${y + 3}h.01`, key: `lights-${y}` }],
]));
