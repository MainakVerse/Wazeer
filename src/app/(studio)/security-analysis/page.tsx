import type { Metadata } from "next";
import { ProjectList } from "@/components/pm/ProjectList";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: `Security Analysis | ${siteConfig.name}`,
};

export default function SecurityAnalysisPage() {
  return <ProjectList title="Security Analysis" />;
}
