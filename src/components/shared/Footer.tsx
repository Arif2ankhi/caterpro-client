import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { NewsletterForm } from "./NewsletterForm";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  XIcon,
  YoutubeIcon,
} from "./SocialIcons";

const quickLinks = [
  { label: "About Us", href: "/#about" },
  { label: "Contact", href: "/#contact" },
  { label: "Services", href: "/packages" },
];

const socialLinks = [
  { label: "Instagram", href: "#", Icon: InstagramIcon },
  { label: "Facebook", href: "#", Icon: FacebookIcon },
  { label: "LinkedIn", href: "#", Icon: LinkedinIcon },
  { label: "YouTube", href: "#", Icon: YoutubeIcon },
  { label: "X", href: "#", Icon: XIcon },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-24 bg-night text-stone-300">
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-saffron/80 to-transparent"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_0.7fr_1fr_1.2fr]">
          <div>
            <BrandLogo variant="light" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-stone-400">
              CaterPro brings trusted caterers, curated menus and honest per-person pricing
              together — so you can host with ease and pay only after your event is
              complete.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {socialLinks.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={`CaterPro on ${label}`}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-stone-200 transition hover:border-saffron/60 hover:bg-saffron hover:text-white"
                >
                  <Icon className="size-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-white">Explore</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-stone-400 transition-colors hover:text-saffron-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div id="contact" className="scroll-mt-28">
            <h3 className="font-display text-lg font-semibold text-white">Get in touch</h3>
            <ul className="mt-5 space-y-3.5 text-sm text-stone-400">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-saffron-light" aria-hidden="true" />
                <span>House 12, Road 7, Gulshan 1, Dhaka 1212</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="size-4 shrink-0 text-saffron-light" aria-hidden="true" />
                <a href="tel:+8801700000000" className="transition-colors hover:text-saffron-light">
                  +880 1700-000000
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="size-4 shrink-0 text-saffron-light" aria-hidden="true" />
                <a href="mailto:hello@caterpro.com" className="transition-colors hover:text-saffron-light">
                  hello@caterpro.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="size-4 shrink-0 text-saffron-light" aria-hidden="true" />
                <span>Sat–Thu, 9:00 AM – 8:00 PM</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              A little warmth in your inbox
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-stone-400">
              Seasonal menus, hosting ideas and partner stories — delivered once a month.
            </p>
            <div className="mt-5">
              <NewsletterForm />
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-stone-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} CaterPro. All rights reserved.</p>
          <p className="text-stone-500">Made for gatherings that feel like home.</p>
        </div>
      </div>
    </footer>
  );
}
