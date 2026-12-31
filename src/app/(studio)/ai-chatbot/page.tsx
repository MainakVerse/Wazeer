import type { Metadata } from "next";
import { Chatbot } from "@/components/chatbot/Chatbot";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: `AI Chatbot | ${siteConfig.name}`,
};

export default function ChatbotPage() {
  return <Chatbot />;
}
