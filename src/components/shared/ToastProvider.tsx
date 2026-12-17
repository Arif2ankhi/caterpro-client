"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastItem extends Required<Omit<ToastInput, "description">> {
  id: number;
  description?: string;
}

interface ToastContextValue {
  toast: (input: ToastInput) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside a ToastProvider");
  }
  return context;
}

const variantStyles: Record<
  ToastVariant,
  { card: string; iconWrap: string; Icon: typeof CheckCircle2 }
> = {
  success: {
    card: "border-emerald-300/30 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-600 shadow-[0_20px_45px_-18px_rgba(5,150,105,0.7)]",
    iconWrap: "bg-white/20 text-white",
    Icon: CheckCircle2,
  },
  error: {
    card: "border-rose-300/30 bg-gradient-to-br from-rose-500 via-red-600 to-rose-700 shadow-[0_20px_45px_-18px_rgba(225,29,72,0.7)]",
    iconWrap: "bg-white/20 text-white",
    Icon: AlertCircle,
  },
  info: {
    card: "border-amber-200/30 bg-gradient-to-br from-amber-400 via-saffron to-saffron-dark shadow-[0_20px_45px_-18px_rgba(217,119,6,0.75)]",
    iconWrap: "bg-white/20 text-white",
    Icon: Info,
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    ({
      title,
      description,
      variant = "info",
      duration = 4500,
    }: ToastInput) => {
      const id = nextId.current++;
      setToasts((current) => [
        ...current.slice(-3),
        { id, title, description, variant, duration },
      ]);
      window.setTimeout(() => dismiss(id), duration);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}

      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 sm:right-6 sm:top-6"
      >
        {toasts.map((item) => {
          const styles = variantStyles[item.variant];
          const Icon = styles.Icon;
          return (
            <div
              key={item.id}
              role={item.variant === "error" ? "alert" : "status"}
              className={`animate-toast-in pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 text-white backdrop-blur-sm ${styles.card}`}
            >
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-xl ${styles.iconWrap}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-sm font-semibold leading-snug">{item.title}</p>
                {item.description ? (
                  <p className="mt-1 text-xs leading-relaxed text-white/85">
                    {item.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="-mr-1 -mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
