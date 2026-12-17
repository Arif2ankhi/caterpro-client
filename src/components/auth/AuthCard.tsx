import type { ReactNode } from "react";
import { AuthStoryPanel, type AuthStoryPanelProps } from "./AuthStoryPanel";

interface AuthCardProps {
  story: AuthStoryPanelProps;
  children: ReactNode;
}

export function AuthCard({ story, children }: AuthCardProps) {
  return (
    <div className="grid w-full max-w-5xl overflow-hidden rounded-[2.25rem] border border-line bg-surface shadow-warm-lg lg:grid-cols-[0.92fr_1.08fr]">
      <AuthStoryPanel {...story} />
      <section className="flex flex-col justify-center p-6 sm:p-10">{children}</section>
    </div>
  );
}
