import type { Metadata } from "next";
import { ProjectList } from "@/components/pm/ProjectList";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: `Performance Analysis | ${siteConfig.name}`,
};

export default function PerformancePage() {
  return <ProjectList title="Performance Analysis" />;
}
