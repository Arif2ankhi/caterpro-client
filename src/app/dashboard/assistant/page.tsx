import type { Metadata } from "next";
import { CaterProAssistantChat } from "@/components/ai/CaterProAssistantChat";

export const metadata: Metadata = {
  title: "CaterPro Assistant | CaterPro",
  description: "AI Catering Guide for package recommendations, menus and booking help.",
};

export default function AssistantPage() {
  return (
    <div className="min-h-screen bg-[#FAFAF9] px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <CaterProAssistantChat />
      </div>
    </div>
  );
}
