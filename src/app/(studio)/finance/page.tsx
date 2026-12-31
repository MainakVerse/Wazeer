import type { Metadata } from "next";
import { Finance } from "@/components/finance/Finance";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: `Finance | ${siteConfig.name}`,
};

export default function FinancePage() {
  return <Finance />;
}
