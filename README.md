# 🍽️ CaterPro Web

> **Frontend for CaterPro — a full-stack catering service booking & management platform.**

[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Components-000000?style=for-the-badge&logo=shadcnui&logoColor=white)](https://ui.shadcn.com/)

---

## 🔗 Live Links & Repositories

| Resource | Link |
| --- | --- |
| 🌐 Live Web App | https://caterpro-client-ruddy.vercel.app |
| ⚡ Live API Base URL | https://caterpro-server-gold.vercel.app |
| 💻 Web Repository | https://github.com/Arif2ankhi/caterpro-client|
| 🛠️ API Repository | https://github.com/Arif2ankhi/caterpro-server |

---

## ✨ Core Features

- **Role-Based Dashboards** — Tailored experiences for `CUSTOMER`, `MANAGER`, and `ADMIN` with protected routes, role-aware sidebar navigation, and server-verified sessions.
- **Package Discovery** — Browse, search, and filter catering packages by category, price range, and featured status with sorting and pagination.
- **Booking & Stripe Payment Flow** — Customers submit booking requests, managers accept or reject them, event status advances forward-only, and full payment unlocks after `Completed` via Stripe Checkout with verified success/cancel pages.
- **MongoDB-Powered Analytics Panels** — Admin and Manager overviews render server-aggregated analytics (monthly revenue, booking status distribution, manager breakdown, top packages) — no frontend total calculations.
- **Manager Event Calendar** — A `List / Calendar` toggle on Confirmed Events plots bookings by `eventDate`, with month navigation and click-to-view detail cards.
- **Customer Printable PDF Booking Summary** — A clean CaterPro-branded quotation/invoice preview with print-optimized styles and **Download PDF** via the browser's Save as PDF dialog.
- **Custom `ConfirmDialog` Modals** — Theme-aware, accessible confirmation dialogs replace native `window.confirm` for package/category deletion and booking cancellation.
- **Toast Notifications** — Success and error feedback for auth, profile updates, booking accept/reject, cancellation, and payment verification.
- **Polished Loading & Error UX** — Route-level `loading.tsx` skeletons/spinners, `error.tsx`, `not-found.tsx`, and `/unauthorized` access-denied handling.
- **AI Catering Assistant Chat** — A Gemini-powered assistant page in the dashboard for menu and package recommendations.
- **Responsive Design** — Mobile-friendly layout with horizontal-scroll data tables, warm amber/cream theme, and dark-mode support.
- **Social Links** — Footer social links including an **X** social link alongside Instagram, Facebook, LinkedIn, and YouTube.

---

## 🧰 Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI Library | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui-style primitives + Lucide icons |
| Authentication | Better Auth (Email/Password + Google OAuth, JWT/JWKS plugin) |
| Database | MongoDB (Better Auth adapter + direct driver) |
| Payments | Stripe Checkout redirect flow |
| AI | CaterPro Assistant chat endpoint |

---

## 📁 App Structure

```text
src/
├─ app/
│  ├─ (public)/            Home, packages, package details
│  ├─ (auth)/              Login, register
│  ├─ dashboard/
│  │  ├─ customer/         Overview, bookings + details, packages, profile
│  │  ├─ manager/          Overview, requests, events, packages, payments
│  │  ├─ admin/            Overview, users, managers, packages, categories, bookings, transactions
│  │  └─ assistant/        AI Catering Assistant
│  ├─ payment/             Success & cancel pages
│  ├─ api/auth/[...all]/   Better Auth handler
│  ├─ loading.tsx          Route loading UI
│  ├─ error.tsx            Error boundary
│  ├─ not-found.tsx        404 page
│  └─ unauthorized/        Access denied page
├─ components/
│  ├─ dashboard/           Role views, analytics, calendar, dialogs
│  ├─ shared/              Navbar, footer, toast provider, social icons
│  └─ ConfirmDialog.tsx    Reusable confirmation modal
└─ lib/                    API clients, auth, formatting, domain types
```

---

## 🔐 Environment Variables

Create `web/.env.local` (values shown are placeholders only):

```env
# Database (shared with Better Auth)
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<db>
DB_NAME=CATERPRO

# Better Auth
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# API base URL
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

> Better Auth owns the `user`, `session`, and `account` collections in MongoDB. Never commit real secrets.

---

## 🚀 Local Setup & Scripts

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
# Copy the template above into web/.env.local and fill in your values

# 3. Ensure the CaterPro API is running (default: http://localhost:5000)

# 4. Start the development server
npm run dev

# 5. Build for production
npm run build

# 6. Start the production server
npm start

# 7. Type-check without emitting
npx tsc --noEmit
```

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `next dev` | Development server |
| `npm run build` | `next build` | Production build |
| `npm start` | `next start` | Serve production build |
| `npm run lint` | `eslint` | Lint source files |
| `npx tsc --noEmit` | `tsc --noEmit` | Type check |

---

## 🧪 Demo / Test Credentials

> Replace placeholders before submission. New signups default to the Customer role; Admins promote users to Manager.

| Role | Email | Password |
| --- | --- | --- |
| Admin | James@bond.com | `[ADMIN_PASSWORD]`  |
| Manager | zarek@tia.com | `[MANAGER_PASSWORD]`|
| Customer | pori@moni.com | `[CUSTOMER_PASSWORD]`  |

---

## 👨‍💻 Author

**Md Arif Hossin**

---

<p align="center">Built with ❤️ for CaterPro — bookings, catering, and payments made simple.</p>
