import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { ToastProvider } from "@/components/shared/ToastProvider";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const themeInitScript = `(function(){try{var t=localStorage.getItem("caterpro-theme");if(t==="dark"){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}}catch(e){}})();`;

export const metadata: Metadata = {
  title: {
    default: "CaterPro — Catering, beautifully done",
    template: "%s | CaterPro",
  },
  description:
    "Discover curated catering packages for weddings, corporate events, birthdays and more. Book with confidence and pay only after your event is completed.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${jakarta.variable}`}
    >
      <body className="min-h-screen bg-cream font-sans text-ink antialiased selection:bg-saffron-soft selection:text-ink">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
