import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: `Dashboard | ${siteConfig.name}`,
};

export default function DashboardPage() {
  return <Dashboard />;
}
