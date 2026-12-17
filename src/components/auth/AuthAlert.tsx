import { AlertCircle, CheckCircle2, Info } from "lucide-react";

export type AuthAlertVariant = "error" | "success" | "info";

export interface AuthAlertState {
  variant: AuthAlertVariant;
  message: string;
}

const styles: Record<AuthAlertVariant, string> = {
  error:
    "border-red-200 bg-red-50 text-red-800 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-200",
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-200",
  info: "border-saffron/25 bg-saffron-tint text-saffron-accent",
};

export function AuthAlert({ variant, message }: AuthAlertState) {
  return (
    <div
      role={variant === "success" ? "status" : "alert"}
      className={`flex items-start gap-3 rounded-2xl border p-3.5 text-sm ${styles[variant]}`}
    >
      {variant === "error" ? (
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      ) : variant === "success" ? (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      ) : (
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      )}
      <p className="leading-relaxed">{message}</p>
    </div>
  );
}
