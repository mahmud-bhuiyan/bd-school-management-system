# School Management System — Full Project Plan

**This file is the single canonical product and delivery spec for the repo.**  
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

| Module | SuperAdmin | Admin | Teacher |
| --- | :---: | :---: | :---: |
| Manage Admins | Yes | No | No |
| Manage Teachers | Yes | Yes | No |
| School Settings | Yes | Yes | No |
| Online Applications | Yes | Yes | No |
| Student Menu | Yes | Yes | View |
| Diary Setting | Yes | Yes | Yes |
| Manage Student ID | Yes | Yes | No |
| Student Attendance | Yes | Yes | Yes |
| Student Accounts | Yes | Yes | No |
| General Accounts | Yes | Yes | No |
| Admit Card | Yes | Yes | Yes |
| Exam & Result | Yes | Yes | Yes |
| Messaging | Yes | Yes | Yes |
| Inventory | Yes | Yes | No |
| HR Menu | Yes | Yes | No |
| HR Attendance | Yes | Yes | Own |
| Machine Attendance | Yes | Yes | No |
| Payroll Menu | Yes | Yes | No |
| Calendar | Yes | Yes | Yes |
| Class Routine | Yes | Yes | Yes |
| Security Users | Yes | No | No |
| Security R&P | Yes | No | No |
| Tickets | Yes | Yes | Yes |
| Basic Settings | Yes | Yes | No |

## 5. Sidebar Modules

1. Dashboard
2. Online Application
3. Student Menu
4. Diary Setting
5. Manage Student ID
6. Student Attendance
7. Student Accounts
8. General Accounts
9. Admit Card
10. Exam & Result
11. Messaging
12. Inventory
13. HR Menu
14. HR Attendance
15. Machine Attendance
16. Payroll Menu
17. Calendar
18. Class Routine
19. Security Users
20. Security R&P (Roles & Permissions)
21. Tickets
22. Basic Settings

For Phase 1, only SuperAdmin + Admin + Teacher panels and public website are built. Remaining modules are scaffolded as "Coming Soon" placeholders.

**Live app navigation (snapshot):** Sidebar entries are built in `lib/constants.ts` from role-specific links plus `PLACEHOLDER_MODULES` in `lib/dashboard-modules.ts`. **Student Menu** is a collapsible group of placeholder links. **School website** (Admin / Superadmin) points at that role’s school settings screen. **Account settings** (`/dashboard/account`, `DASHBOARD_ACCOUNT_HREF`) is linked from the sidebar footer for every role. The in-app placeholder list is **smaller** than the full matrix in §4–§5 (e.g. *Basic Settings*, *General Accounts*, *Messaging*, *HR Menu*, *HR Attendance* are not placeholder rows until those modules exist).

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

- **User** — name, email, hashed password, role (`superadmin` | `admin` | `teacher`), optional avatar, optional **phone** (local mobile: **exactly 11 digits** when set; no country-code field; omitted when cleared), address, `isActive`, `createdBy`, `lastLogin`, `themePreference` (`light` | `dark`, default `dark`), timestamps. Legacy `phoneCountryCode` values on old documents are removed with `$unset` when the user saves their profile via `PATCH /api/users/me`.
- **SchoolSettings** — school branding, homepage content, theme colors, contact details, SEO, timestamps.
- **Student**, **Class**, **Attendance**, **Ticket** — as in the original spec; scaffold or implement per phase.

## 8. Phase-by-phase build plan

| Phase | Focus |
| --- | --- |
| 1 | Project setup, MongoDB, User model, Auth.js credentials, seed SuperAdmin, login, middleware/proxy, role redirects |
| 2 | Dashboard layout: sidebar (role-filtered nav), topbar, mobile sheet, stat cards |
| 3 | SuperAdmin: admins, teachers, school settings, security users placeholder |
| 4 | Admin: teachers (no hard delete), school website settings |
| 5 | Teacher: dashboard, profile, account (incl. password), routine/tickets placeholders |
| 6 | Public website: homepage content + branding from settings |
| 7 | “Coming Soon” pages for all other sidebar modules |
| 8 | Responsive polish, tables, forms, loading/empty states |

## 9. API Routes

- `POST` / `GET` — `/api/auth/[...nextauth]` (Auth.js)
- Users: `GET/POST /api/users`, `GET/PUT/DELETE /api/users/[id]`, `PATCH .../status`, `PATCH .../password`
- Authenticated profile: `GET/PATCH /api/users/me` (name, email, optional 11-digit `phone` or empty to clear); `PATCH /api/users/me/theme` (dashboard `light` / `dark`)
- Settings: `GET/PUT /api/settings`
- Upload: `POST /api/upload`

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

- No-login required
- School branding from settings
- Homepage welcome/about text and contact details
- Metadata SEO and ISR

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

- Role-based login and redirects
- SuperAdmin/Admin/Teacher permissions work
- Public website works without login
- Responsive at 375px, 768px, 1280px
- Loading, empty, and error states covered
- Env vars documented
- MongoDB indexes and auth secret secured

## 15. Repo implementation snapshot

Short-lived reference for what the **repo actually ships today** when it differs from the long-term module matrix (§4–§5).

| Area | Details |
| --- | --- |
| **Account** | Route `/dashboard/account`; profile form (name, email, phone) with dirty-state **Save profile**; password change in a **modal**; feedback via **toasts** (`react-hot-toast`), not inline success banners. |
| **Phone** | Shared helpers in `lib/user-phone.ts` (`USER_PHONE_DIGITS` = 11, sanitize digits-only input). **Frontend** validation before `PATCH`; **backend** Zod on `PATCH /api/users/me`. |
| **Toasts** | `AppToaster` mounted in `app/layout.tsx` inside `AuthSessionProvider`; styled for light/dark (`html.dark`). |
| **Placeholder modules** | Source of truth: `PLACEHOLDER_MODULES` in `lib/dashboard-modules.ts` — e.g. Manage Student ID, Student Attendance, Student Accounts, Admit Card, Exam & Result, Inventory, Calendar, Class Routine, Security R&P, Tickets (each row lists allowed roles). **Student Menu** slugs: `STUDENT_MENU_SLUGS` in the same file. |

