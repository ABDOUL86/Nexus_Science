# FacturaFlow - Work Log

## Session: 2026-05-30

### What was built
Complete SaaS invoice and client management application "FacturaFlow" — a French-language single-page application.

### Files created/modified

#### State Management
- **`src/lib/store.ts`** — Zustand store with types, navigation state, auth persistence (localStorage), and `apiFetch` helper

#### Theme & Layout
- **`src/app/globals.css`** — Custom emerald green theme with oklch color values, custom scrollbar styling
- **`src/app/layout.tsx`** — Updated metadata for FacturaFlow, French language, Sonner toaster

#### API Routes (8 endpoints)
- **`src/app/api/auth/register/route.ts`** — POST: user registration with bcrypt password hashing
- **`src/app/api/auth/login/route.ts`** — POST: credential verification, returns user + token
- **`src/app/api/clients/route.ts`** — GET (list) & POST (create) clients
- **`src/app/api/clients/[id]/route.ts`** — GET, PUT, DELETE for individual client (with ownership check)
- **`src/app/api/invoices/route.ts`** — GET (with status filter) & POST (create with auto-calculation, auto-numbering)
- **`src/app/api/invoices/[id]/route.ts`** — GET, PUT, DELETE for individual invoice (with ownership check)
- **`src/app/api/invoices/[id]/remind/route.ts`** — POST: creates reminder with auto-type escalation (gentle→urgent→final)
- **`src/app/api/stats/route.ts`** — GET: dashboard KPIs (total revenue, pending, overdue count, client count, monthly chart data, recent invoices)
- **`src/app/api/settings/route.ts`** — GET & PUT user profile/company settings

#### Frontend SPA (`src/app/page.tsx`)
All views rendered client-side via Zustand navigation state:

1. **Landing Page** — Marketing page with hero, feature cards, pricing (3 plans), CTA section, footer
2. **Login Page** — Email/password authentication card
3. **Register Page** — Name/email/password registration card
4. **Main Layout** — Sidebar navigation + top bar + content area, responsive (Sheet for mobile)
5. **Dashboard** — 4 KPI cards, monthly revenue bar chart (recharts), recent invoices table, quick actions
6. **Clients List** — Search, table with CRUD actions, delete confirmation dialog
7. **Client Form** — Create/edit with all fields, validation
8. **Invoices List** — Status filter tabs, search, status badges with color coding
9. **Invoice Form** — Client dropdown, date pickers, dynamic line items (add/remove), auto-calculated totals, tax rate
10. **Invoice Detail** — Full invoice preview, company/client info, items table, totals, action buttons (edit/send/mark paid/duplicate/delete/reminder), overdue warning, reminder history
11. **Reminders** — Overdue invoice alerts, reminder history with type filtering
12. **Settings** — Company profile form (name, email, company, SIRET, address, city, zip, country, phone)

### Dependencies installed
- `bcryptjs` + `@types/bcryptjs` for password hashing

### Design choices
- **Color theme**: Emerald green (oklch-based) for primary, with amber/red/sky for KPI accents
- **All UI text**: French (FR)
- **Responsive**: Mobile-first with hamburger Sheet sidebar
- **Animations**: Framer Motion for page transitions
- **Toast notifications**: Sonner library
- **Invoice numbering**: Auto-format `FAC-YYYY-MM-NNN`
- **Auth**: Simple header-based (`X-User-Id`) with localStorage persistence
