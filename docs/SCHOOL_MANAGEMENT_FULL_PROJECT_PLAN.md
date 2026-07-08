# School Management System — Full Project Plan

**This file is the single canonical product and delivery spec for the repo.**  
For the current as-built status of every module, see [PROJECT_STATUS_AND_MODULES.md](./PROJECT_STATUS_AND_MODULES.md).  
For run instructions, see [README.md](../README.md).

> Next.js + MERN Stack | Fully Responsive | Single School

## Table of contents

1. [Project overview](#1-project-overview)
2. [Tech stack](#2-tech-stack)
3. [Role system](#3-role-system)
4. [Permission matrix](#4-permission-matrix)
5. [Sidebar modules](#5-sidebar-modules)
6. [Folder structure](#6-folder-structure)
7. [Database models](#7-database-models)
8. [Phase-by-phase build plan](#8-phase-by-phase-build-plan)
9. [API routes](#9-api-routes)
10. [UI and responsiveness](#10-ui-and-responsiveness)
11. [Public website](#11-public-website)
12. [Environment variables](#12-environment-variables)
13. [Cursor prompt starters](#13-cursor-prompt-starters)
14. [Timeline and launch checklist](#14-timeline-and-launch-checklist)
15. [Repo implementation snapshot](#15-repo-implementation-snapshot)
16. [Module completion tracker](#16-module-completion-tracker)

---

## 1. Project Overview

A single-school management system with:
- SuperAdmin panel - full system control
- Admin panel - manages teachers and school settings
- Teacher panel - profile, classes, notices
- Public website - school-facing homepage configured by staff
- Fully responsive design (mobile-first, works on all screen sizes)

## 2. Tech Stack

- Framework: Next.js (App Router)
- Language: TypeScript
- Styling: Tailwind CSS + shadcn/ui
- Database: MongoDB Atlas
- ODM: Mongoose
- Auth: NextAuth.js (JWT strategy)
- File Upload: Cloudinary (images, avatars, documents)
- PDF Export: @react-pdf/renderer or jsPDF
- Email: Nodemailer + Gmail SMTP
- Charts: Recharts
- Icons: Lucide React
- Date Handling: date-fns
- Form Handling: React Hook Form + Zod
- HTTP Client: Axios
- Toast Notifications: react-hot-toast (global `<Toaster />` in root layout via `components/providers/app-toaster.tsx`)
- Table: @tanstack/react-table

## 3. Role System

- SuperAdmin
  - Can create/edit/delete Admins
  - Can create/edit/delete Teachers
  - Can manage all modules
  - Can manage school settings
  - Can edit own **Account settings** (`/dashboard/account`): name, email, optional 11-digit phone, password
- Admin
  - Can create/edit/delete Teachers
  - Can manage most modules (except system-level)
  - Can edit own **Account settings** (`/dashboard/account`): name, email, optional 11-digit phone, password
- Teacher
  - Can view own profile
  - Can view assigned classes
  - Can view notices
  - Can update own password from **Account settings** (`/dashboard/account`, modal)
  - Can edit own **Account settings** (`/dashboard/account`): name, email, optional 11-digit phone, password

## 4. Permission Matrix

| Module | SuperAdmin | Admin | Teacher | Status |
| --- | :---: | :---: | :---: | --- |
| Manage Admins | Yes | No | No | **Complete** |
| Manage Teachers | Yes | Yes | No | **Complete** |
| School Settings | Yes | Yes | No | **Complete** |
| Class Management | Yes | Yes | No | **Complete** |
| Online Applications | Yes | Yes | No | Remaining (not started) |
| Student Menu | Yes | Yes | View | Partial (Class List, Student List, Admit Card live) |
| Diary Setting | Yes | Yes | Yes | Remaining (not started) |
| Student Management | Yes | Yes | No | **Complete** |
| Student Attendance | Yes | Yes | Yes | Remaining (scaffolded) |
| Student Accounts | Yes | Yes | No | Remaining (scaffolded) |
| General Accounts | Yes | Yes | No | Remaining (not started) |
| Admit Card | Yes | Yes | Yes | **Complete (v1)** |
| Exam & Result | Yes | Yes | Yes | Remaining (scaffolded) |
| Messaging | Yes | Yes | Yes | Remaining (not started) |
| Inventory | Yes | Yes | No | Remaining (scaffolded) |
| HR Menu | Yes | Yes | No | Remaining (not started) |
| HR Attendance | Yes | Yes | Own | Remaining (not started) |
| Machine Attendance | Yes | Yes | No | Remaining (not started) |
| Payroll Menu | Yes | Yes | No | Remaining (not started) |
| Calendar | Yes | Yes | Yes | Remaining (scaffolded) |
| Class Routine | Yes | Yes | Yes | Remaining (scaffolded) |
| Security Users | Yes | No | No | Remaining (scaffolded) |
| Security R&P | Yes | No | No | Remaining (scaffolded) |
| Tickets | Yes | Yes | Yes | Remaining (scaffolded) |
| Basic Settings | Yes | Yes | No | Remaining (not started) |
| Activity logs | Yes | Yes | Own | **Complete** |

**Status labels:** **Complete** = working UI + API + model (where applicable). **Remaining (scaffolded)** = sidebar/route exists with “Coming soon” placeholder only. **Remaining (not started)** = not in codebase yet.

## 5. Sidebar Modules

1. Dashboard — **Complete**
2. Online Application — **Remaining (not started)**
3. Student Menu — **Partial** — collapsible group; **Class List**, **Student List**, and **Admit Card** are live; other child links are placeholders (Student Attendance, Student Accounts, Exam & Result)
4. Diary Setting — **Remaining (not started)**
5. Student Management — **Complete**
6. Student Attendance — **Remaining (scaffolded)**
7. Student Accounts — **Remaining (scaffolded)**
8. General Accounts — **Remaining (not started)**
9. Admit Card — **Complete (v1)**
10. Exam & Result — **Remaining (scaffolded)**
11. Messaging — **Remaining (not started)**
12. Inventory — **Remaining (scaffolded)**
13. HR Menu — **Remaining (not started)**
14. HR Attendance — **Remaining (not started)**
15. Machine Attendance — **Remaining (not started)**
16. Payroll Menu — **Remaining (not started)**
17. Calendar — **Remaining (scaffolded)**
18. Class Routine — **Remaining (scaffolded)**
19. Security Users — **Remaining (scaffolded)**
20. Security R&P (Roles & Permissions) — **Remaining (scaffolded)**
21. Tickets — **Remaining (scaffolded)**
22. Basic Settings — **Remaining (not started)**

**Also live (not numbered in §5 list):**

- **Manage Admins** (SuperAdmin sidebar) — **Complete**
- **Manage Teachers** / **Teachers** (SuperAdmin + Admin sidebar) — **Complete**
- **School website** (SuperAdmin + Admin sidebar → school settings) — **Complete**
- **Account settings** (sidebar footer, all roles) — **Complete**
- **Activity logs** (sidebar, all roles; scoped by role) — **Complete**
- **Public website** (`app/(public)/`, no login) — **Complete** (Phase 6 deliverable)

Phases 1–6 are **Complete**. Remaining sidebar modules are either scaffolded as “Coming Soon” placeholders (Phase 7 partial) or not started.

**Live app navigation (snapshot):** Sidebar entries are built in `lib/constants.ts` from role-specific links plus `PLACEHOLDER_MODULES` in `lib/dashboard-modules.ts`. **Student Menu** is a collapsible group of placeholder links. **School website** (Admin / Superadmin) points at that role’s school settings screen. **Account settings** (`/dashboard/account`, `DASHBOARD_ACCOUNT_HREF`) is linked from the sidebar footer for every role. The in-app placeholder list is **smaller** than the full matrix in §4–§5 (e.g. *Basic Settings*, *General Accounts*, *Messaging*, *HR Menu*, *HR Attendance* are not placeholder rows until those modules exist). See [§16 Module completion tracker](#16-module-completion-tracker) for the authoritative status table.

## 6. Folder Structure

```text
school-management/
├── app/
│   ├── (public)/
│   ├── (auth)/
│   ├── (dashboard)/
│   └── api/
├── components/
│   └── providers/        # e.g. session, theme sync, react-hot-toast Toaster
├── lib/
├── models/
├── types/
├── hooks/
└── public/
```

## 7. Database Models

Implement in `models/*.ts` with Mongoose. Core entities:

- **User** — **Complete** — name, email, hashed password, role (`superadmin` | `admin` | `teacher`), optional avatar, optional **phone** (local mobile: **exactly 11 digits** when set; no country-code field; omitted when cleared), address, `isActive`, `createdBy`, `lastLogin`, `themePreference` (`light` | `dark`, default `dark`), timestamps. Legacy `phoneCountryCode` values on old documents are removed with `$unset` when the user saves their profile via `PATCH /api/users/me`.
- **SchoolSettings** — **Complete** — school branding, homepage content, theme colors, contact details, SEO, timestamps.
- **AuditLog** — **Complete** — append-only audit trail: actor snapshot, action code, summary, target, `visibility` (`school` | `system`), `schoolScope`, IP/user-agent, `createdAt` only (no updates/deletes).
- **Student** — **Complete** — student registration with auto-generated 10-digit ID (`YYYY` + class code + serial), `classId` ref to SchoolClass, class/section/roll, guardian details, active/inactive tabs; deactivate only (no hard delete).
- **SchoolClass** — **Complete** — class definitions: name, `classCode` (1–99, unique), section capacity, sort order, active flag; bootstrap levels 1–12 on first access.
- **Attendance**, **Ticket** — **Remaining (not started)**.

## 8. Phase-by-phase build plan

| Phase | Focus | Status |
| --- | --- | --- |
| 1 | Project setup, MongoDB, User model, Auth.js credentials, seed SuperAdmin, login, middleware/proxy, role redirects | **Complete** |
| 2 | Dashboard layout: sidebar (role-filtered nav), topbar, mobile sheet, stat cards | **Complete** |
| 3 | SuperAdmin: admins, teachers, school settings, security users placeholder | **Complete** (Security Users page is placeholder only) |
| 4 | Admin: teachers (no hard delete), school website settings | **Complete** |
| 5 | Teacher: dashboard, profile, account (incl. password), routine/tickets placeholders | **Complete** (routine/tickets are placeholders) |
| 6 | Public website: homepage content + branding from settings | **Complete** |
| 7 | “Coming Soon” pages for all other sidebar modules | **Remaining** — 10 modules scaffolded in `PLACEHOLDER_MODULES`; 8 spec modules not in nav |
| 8 | Responsive polish, tables, forms, loading/empty states | **Remaining** — user/student/class tables/forms/toasts done; admit-card PDF integrated; upload, email UI, charts not integrated |

## 9. API Routes

- `POST` / `GET` — `/api/auth/[...nextauth]` (Auth.js) — **Complete**
- Users: `GET/POST /api/users`, `GET/PUT/DELETE /api/users/[id]`, `PATCH .../status`, `PATCH .../password` — **Complete** (status via `PUT`; no separate `GET /api/users/[id]` or `PATCH .../status` route)
- Authenticated profile: `GET/PATCH /api/users/me` (name, email, optional 11-digit `phone` or empty to clear); `PATCH /api/users/me/theme` (dashboard `light` / `dark`) — **Complete**
- Settings: `GET/PUT /api/settings` — **Complete**
- Audit logs: `GET /api/audit-logs` — **Complete** (read-only, role-scoped; append-only — no write/delete routes). User CRUD always logged via `lib/user-mutations.ts`. Student CRUD logged via `lib/student-mutations.ts`. Email via `lib/email.ts` (`email.send`, `email.failed`). Messaging module should log `message.send` when built.
- Students: `GET/POST /api/students`, `GET/PUT /api/students/[id]`, `GET /api/students/[id]/history` — **Complete** (Admin + SuperAdmin create/update; Teacher read-only list; paginated list with filters; deactivate via `isActive`; per-student audit history).
- Classes: `GET/POST /api/classes`, `GET/PUT /api/classes/[id]` — **Complete** (Admin + SuperAdmin; list with student counts; deactivate blocked if students enrolled).
- Admit cards: `GET /api/admit-cards/[studentId]/pdf` — **Complete** (SuperAdmin + Admin + Teacher; term query param; inline or download; bulk ZIP from client).
- Upload: `POST /api/upload` — **Remaining (not started)**

## 10. UI and responsiveness

- Tailwind only (no inline styles)
- shadcn/ui as base components
- Mobile-first responsive strategy
- Sidebar drawer on mobile
- Tables with horizontal scroll on mobile
- Grid patterns for forms and cards
- Skeletons + empty states required
- **Toasts:** Use `toast.success` / `toast.error` from `react-hot-toast` for transient feedback (e.g. Account settings after save or validation failure) instead of large inline alert banners where appropriate.

## 11. Public website

- No-login required — **Complete**
- School branding from settings — **Complete**
- Homepage welcome/about text and contact details — **Complete**
- Metadata SEO and ISR — **Complete**

## 12. Environment variables

Copy from `.env.example`. Typical `.env.local`:

```env
MONGODB_URI=
AUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000

NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM=
```

`NEXTAUTH_SECRET` remains a valid alias for `AUTH_SECRET` in Auth.js v5.

## 13. Cursor prompt starters

Use the six prompt blocks you provided for:
- project setup
- auth system
- dashboard layout
- user management
- school settings

## 14. Timeline and launch checklist

**Timeline:** about 3–4 weeks total for the full spec.

**Launch checklist:**

- [x] Role-based login and redirects
- [x] SuperAdmin/Admin/Teacher permissions work (for live modules)
- [x] Class management (CRUD, student counts, deactivate guard)
- [x] Public website works without login
- [x] Responsive at 375px, 768px, 1280px (dashboard shell and live panels)
- [ ] Loading, empty, and error states covered (all modules)
- [x] Env vars documented
- [ ] MongoDB indexes and auth secret secured (beyond User/Settings basics)
- [ ] All sidebar modules implemented (16 of 22 + extras still remaining; see §16)
- [x] PDF export integrated (admit cards v1 via `@react-pdf/renderer`)
- [ ] Cloudinary upload, email UI, and charts integrated

## 15. Repo implementation snapshot

Short-lived reference for what the **repo actually ships today** when it differs from the long-term module matrix (§4–§5). **Authoritative module status:** [§16 Module completion tracker](#16-module-completion-tracker).

| Area | Details |
| --- | --- |
| **Account** | Route `/dashboard/account`; profile form (name, email, phone) with dirty-state **Save profile**; password change in a **modal**; feedback via **toasts** (`react-hot-toast`), not inline success banners. |
| **Phone** | Shared helpers in `lib/user-phone.ts` (`USER_PHONE_DIGITS` = 11, sanitize digits-only input). **Frontend** validation before `PATCH`; **backend** Zod on `PATCH /api/users/me`. |
| **Toasts** | `AppToaster` mounted in `app/layout.tsx` inside `AuthSessionProvider`; styled for light/dark (`html.dark`). |
| **Placeholder modules** | Source of truth: `PLACEHOLDER_MODULES` in `lib/dashboard-modules.ts` — Student Attendance, Student Accounts, Exam & Result, Inventory, Calendar, Class Routine, Security R&P, Tickets (each row lists allowed roles). **Class List**, **Student List**, and **Admit Card** use real routes under `/dashboard/{role}/classes`, `/students`, `/admit-cards`. **Student Menu** slugs: `STUDENT_MENU_SLUGS` in the same file. Nav assembly: `lib/constants.ts`. |
| **Models** | `models/User.ts`, `models/SchoolSettings.ts`, `models/AuditLog.ts`, `models/Student.ts`, `models/SchoolClass.ts`. No Attendance or Ticket schemas yet. |
| **Activity logs** | Route `/dashboard/activity-logs`; `GET /api/audit-logs`; writers in `lib/audit-log.ts`, `lib/user-mutations.ts`, `lib/student-mutations.ts`, `lib/class-mutations.ts`. **SuperAdmin** sees all logs; **Admin** sees all Admin + Teacher actor logs; **Teacher** sees own `actorId` only. Logs cannot be deleted. |
| **PDF export** | Admit cards v1 via `@react-pdf/renderer` — `lib/admit-card-pdf.ts`, `components/pdf/admit-card-document.tsx`, `GET /api/admit-cards/[studentId]/pdf`. |
| **Dependencies not wired** | `cloudinary`, `next-cloudinary`, `recharts`, TipTap, `@tanstack/react-table`, `axios` — installed but unused in app code. `nodemailer` has `lib/email.ts` but no callers yet. |

## 16. Module completion tracker

**Summary:** 12 areas **Complete** · 8 of 22 sidebar modules **Remaining (scaffolded)** · 9 of 22 **Remaining (not started)** · upload, email UI **Remaining (not started)** · PDF **Complete (admit cards v1)**

| Module / area | Status | Notes | Key paths |
| --- | --- | --- | --- |
| Dashboard | **Complete** | Role home pages with stat cards | `app/dashboard/superadmin/page.tsx`, `app/dashboard/admin/page.tsx`, `app/dashboard/teacher/page.tsx` |
| Manage Admins | **Complete** | SuperAdmin CRUD | `app/dashboard/superadmin/admins/` |
| Manage Teachers | **Complete** | SuperAdmin + Admin; Admin soft-deletes only | `app/dashboard/superadmin/teachers/`, `app/dashboard/admin/teachers/` |
| School Settings / School website | **Complete** | Branding + homepage content | `app/dashboard/*/settings/`, `app/api/settings/`, `models/SchoolSettings.ts` |
| Account settings | **Complete** | All roles; profile + password modal | `app/dashboard/account/`, `app/api/users/me/` |
| Public website | **Complete** | ISR, SEO, settings-driven | `app/(public)/page.tsx`, `lib/public-site-queries.ts` |
| Auth & roles | **Complete** | Credentials login, JWT, proxy redirects | `lib/auth.ts`, `app/api/auth/`, `proxy.ts` |
| Activity logs | **Complete** | SuperAdmin: all; Admin: admin+teacher actors; Teacher: own | `lib/audit-log-query.ts`, `lib/user-mutations.ts`, `app/dashboard/activity-logs/` |
| Online Application | Remaining (not started) | Not in sidebar or codebase | — |
| Class Management | **Complete** | CRUD, student counts, deactivate guard, bootstrap 1–12 | `models/SchoolClass.ts`, `app/dashboard/*/classes/`, `app/api/classes/` |
| Student Menu (group) | Partial | Collapsible nav; Class List, Student List, Admit Card live; other children placeholders | `lib/constants.ts`, `STUDENT_MENU_SLUGS` |
| Diary Setting | Remaining (not started) | Not in `PLACEHOLDER_MODULES` or nav | — |
| Student Management | **Complete** | Auto ID `YYYYCCSSS`, active/inactive tabs, full CRUD, audit logs | `models/Student.ts`, `app/dashboard/*/students/`, `app/api/students/` |
| Student Attendance | Remaining (scaffolded) | Coming soon placeholder | slug `student-attendance` |
| Student Accounts | Remaining (scaffolded) | Coming soon placeholder | slug `student-accounts` |
| General Accounts | Remaining (not started) | Not in sidebar or codebase | — |
| Admit Card | **Complete (v1)** | Term selector, preview, per-student PDF, bulk ZIP by class | `app/dashboard/*/admit-cards/`, `app/api/admit-cards/[studentId]/pdf/`, `lib/admit-card-pdf.ts` |
| Exam & Result | Remaining (scaffolded) | Coming soon placeholder | slug `exam-result` |
| Messaging | Remaining (not started) | Not in sidebar; admin dashboard shows “Coming in a later phase” | — |
| Inventory | Remaining (scaffolded) | Coming soon placeholder | slug `inventory` |
| HR Menu | Remaining (not started) | Not in sidebar or codebase | — |
| HR Attendance | Remaining (not started) | Not in sidebar or codebase | — |
| Machine Attendance | Remaining (not started) | Not in sidebar or codebase | — |
| Payroll Menu | Remaining (not started) | Not in sidebar or codebase | — |
| Calendar | Remaining (scaffolded) | Coming soon placeholder | slug `calendar` |
| Class Routine | Remaining (scaffolded) | Module slug for admin/superadmin; teacher dedicated page | `app/dashboard/teacher/routine/page.tsx`, slug `class-routine` |
| Security Users | Remaining (scaffolded) | Dedicated page, inline “Coming soon” | `app/dashboard/superadmin/security-users/page.tsx` |
| Security R&P | Remaining (scaffolded) | Coming soon placeholder | slug `security-rp` |
| Tickets | Remaining (scaffolded) | Module slug + teacher dedicated page | `app/dashboard/teacher/tickets/page.tsx`, slug `tickets` |
| Basic Settings | Remaining (not started) | Distinct from school website settings; not in nav | — |
| File upload (Cloudinary) | Remaining (not started) | Deps installed; no `/api/upload` or upload UI | — |
| Email (Nodemailer) | Remaining (not started) | `lib/email.ts` ready; no app callers yet | `lib/email.ts` |
| PDF export | **Complete (admit cards v1)** | `@react-pdf/renderer` + bulk ZIP via JSZip | `lib/admit-card-pdf.ts`, `components/pdf/admit-card-document.tsx` |

Placeholder UI is rendered by `components/dashboard/placeholder-module-page.tsx` via `app/dashboard/{role}/module/[slug]/page.tsx`.
