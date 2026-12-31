import type { Metadata } from "next";
import { ProjectList } from "@/components/pm/ProjectList";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: `Code Analysis | ${siteConfig.name}`,
};

export default function CodeAnalysisPage() {
  return <ProjectList title="Code Analysis" />;
}
