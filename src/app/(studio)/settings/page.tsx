import type { Metadata } from "next";
import { Settings } from "@/components/settings/Settings";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: `Settings | ${siteConfig.name}`,
};

export default function SettingsPage() {
  return <Settings />;
}
