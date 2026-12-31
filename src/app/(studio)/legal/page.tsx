import type { Metadata } from "next";
import { Legal } from "@/components/legal/Legal";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: `Legal | ${siteConfig.name}`,
};

export default function LegalPage() {
  return <Legal />;
}
