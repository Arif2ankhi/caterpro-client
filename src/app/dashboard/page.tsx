"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    const user = session?.user as { role?: string | null } | undefined;
    if (!user) {
      router.replace("/login");
      return;
    }
    const role = String(user.role || "CUSTOMER").toUpperCase();
    const target = ["CUSTOMER", "MANAGER", "ADMIN"].includes(role)
      ? role.toLowerCase()
      : "customer";
    router.replace(`/dashboard/${target}`);
  }, [isPending, router, session]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-4 text-sm font-medium text-ink-soft shadow-card">
        <Loader2 className="size-4 animate-spin text-saffron-accent" aria-hidden="true" />
        Opening your dashboard…
      </div>
    </div>
  );
}
