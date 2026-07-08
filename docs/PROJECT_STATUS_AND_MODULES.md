# BD School Management System — Project Status & Modules

**As-built reference** for what the repo ships today.  
For the long-term product spec and phase plan, see [SCHOOL_MANAGEMENT_FULL_PROJECT_PLAN.md](./SCHOOL_MANAGEMENT_FULL_PROJECT_PLAN.md).  
For run instructions, see [README.md](../README.md).

> Last aligned with codebase: July 2026

---

## Table of contents

1. [Executive summary](#1-executive-summary)
2. [Architecture overview](#2-architecture-overview)
3. [Role & permission matrix](#3-role--permission-matrix)
4. [Module-by-module detail](#4-module-by-module-detail)
5. [API reference](#5-api-reference)
6. [Data model reference](#6-data-model-reference)
7. [Route inventory](#7-route-inventory)
8. [lib/ module index](#8-lib-module-index)
9. [UI component inventory](#9-ui-component-inventory)
10. [Dependencies: installed vs wired](#10-dependencies-installed-vs-wired)
11. [Environment & operations](#11-environment--operations)
12. [Completion summary for game-planning](#12-completion-summary-for-game-planning)

---

## 1. Executive summary

| Item | Value |
|------|-------|
| **Stack** | Next.js 16 (App Router) · TypeScript · Tailwind CSS · MongoDB (Mongoose) · Auth.js v5 (JWT) |
| **Scope** | Single-school management system with public website + staff dashboard |
| **Roles** | SuperAdmin · Admin · Teacher |
| **Database** | MongoDB database `school-db` (see `lib/db.ts`) |
| **Complete feature areas** | 12 |
| **Scaffolded placeholders** | 9 sidebar modules + 3 dedicated placeholder pages |
| **Not started** | 9+ spec modules (no nav/code yet) |
| **Phases** | 1–6 complete · 7 partial (placeholders) · 8 partial (tables/forms/toasts done; upload/charts/email UI not wired) |

**Complete areas:** Authentication, dashboard shell, user management (admins/teachers), class management, student management, admit cards v1, school settings / public website, account settings, activity logs, theme system.

---

## 2. Architecture overview

```mermaid
flowchart TB
  subgraph clients [Clients]
    Public[Public website]
    Staff[Staff dashboard]
  end

  subgraph nextjs [Next.js App Router]
    Pages[Server pages + layouts]
    API[API routes]
    Proxy[proxy.ts auth gate]
  end

  subgraph libLayer [lib layer]
    Auth[auth + auth-roles]
    Query[query modules]
    Mut[mutation modules]
    Audit[audit-log]
  end

  subgraph data [MongoDB school-db]
    User
    Student
    SchoolClass
    SchoolSettings
    AuditLog
  end

  Public --> Pages
  Staff --> Proxy --> Pages
  Staff --> API
  Pages --> libLayer
  API --> libLayer
  libLayer --> data
```

**Request flow (staff):**

1. `proxy.ts` guards `/dashboard/*` — redirects unauthenticated users to `/login`.
2. Role-specific layouts (`admin`, `teacher`) or per-page checks (`superadmin`) enforce access.
3. Pages call `lib/*` query/mutation helpers or client components fetch `/api/*`.
4. Mutations write append-only audit logs via `lib/audit-log.ts`.

**Auth helpers:** `lib/auth-roles.ts` — `canManageUsersApi`, `canManageStudentsApi`, `canAccessAdmitCardApi`, `canListStudentsApi`.

---

## 3. Role & permission matrix

| Module | SuperAdmin | Admin | Teacher | Status |
|--------|:---:|:---:|:---:|--------|
| Dashboard home | Yes | Yes | Yes | **Complete** |
| Manage Admins | Yes | — | — | **Complete** |
| Manage Teachers | Yes | Yes | — | **Complete** |
| Security Users | Yes | — | — | Scaffolded |
| Class Management | Yes | Yes | — | **Complete** |
| Student Management | Yes | Yes | — | **Complete** |
| Admit Card v1 | Yes | Yes | Yes | **Complete** |
| School Settings / website | Yes | Yes | — | **Complete** |
| Account settings | Yes | Yes | Yes | **Complete** |
| Activity logs | All logs | Admin + Teacher actors | Own only | **Complete** |
| Student Attendance | Yes | Yes | Yes | Scaffolded |
| Student Accounts | Yes | Yes | — | Scaffolded |
| Exam & Result | Yes | Yes | Yes | Scaffolded |
| Inventory | Yes | Yes | — | Scaffolded |
| Calendar | Yes | Yes | Yes | Scaffolded |
| Class Routine | Yes | Yes | View page | Scaffolded |
| Security R&P | Yes | — | — | Scaffolded |
| Tickets | Yes | Yes | View page | Scaffolded |
| Online Applications | — | — | — | Not started |
| Diary Setting | — | — | — | Not started |
| General Accounts | — | — | — | Not started |
| Messaging | — | — | — | Not started |
| HR / Payroll / Machine Attendance | — | — | — | Not started |
| Basic Settings | — | — | — | Not started |
| File upload (Cloudinary) | — | — | — | Not started |

**Status labels:**

- **Complete** — working UI + API + model (where applicable)
- **Scaffolded** — sidebar/route exists with “Coming soon” placeholder
- **Not started** — in long-term spec but absent from nav/code

---

## 4. Module-by-module detail

### 4.1 Authentication & session

| Item | Detail |
|------|--------|
| **Routes** | `/login`, `/api/auth/[...nextauth]` |
| **Files** | `lib/auth.ts`, `proxy.ts` |
| **Behavior** | Credentials login; JWT sessions; inactive users blocked; failed logins audited; role redirect to `/dashboard/{role}`; dashboard routes require session |
| **Seed** | `npm run seed` → `superadmin@school.com` / `Admin@1234` (`scripts/seed.ts`) |

**Audit actions:** `auth.login`, `auth.login_failed`, `auth.logout`

---

### 4.2 Dashboard shell (all roles)

| Item | Detail |
|------|--------|
| **Layout** | `app/dashboard/layout.tsx` |
| **Components** | `SidebarNav`, `MobileSidebar`, `SidebarAccountProfile`, `ScrollablePane`, loading skeleton |
| **Nav source** | `lib/constants.ts` + `lib/dashboard-modules.ts` |
| **Theme** | Light/dark via `themePreference` on User; boot script (`lib/theme-boot-script.ts`) + `PATCH /api/users/me/theme` |

**Role home routes:**

- SuperAdmin → `/dashboard/superadmin`
- Admin → `/dashboard/admin`
- Teacher → `/dashboard/teacher`

---

### 4.3 Manage Admins (SuperAdmin only)

| Item | Detail |
|------|--------|
| **Routes** | `/dashboard/superadmin/admins`, `.../add`, `.../[id]/edit` |
| **API** | `GET/POST /api/users`, `PUT/DELETE /api/users/[id]` |
| **Features** | Paginated list, search, activate/deactivate, create/edit (name, email, password), soft-delete, audit logs |
| **Components** | `components/dashboard/users-table.tsx`, `form-fields` |

---

### 4.4 Manage Teachers (SuperAdmin + Admin)

| Item | Detail |
|------|--------|
| **Routes** | SuperAdmin: `/dashboard/superadmin/teachers/*`; Admin: `/dashboard/admin/teachers/*` |
| **Guard** | `app/dashboard/admin/layout.tsx` enforces admin role |
| **Features** | Same CRUD as admins but `role=teacher`; Admin cannot manage admins |
| **Components** | `UsersTable` (SuperAdmin); `AdminTeacherUsersPanel` → `UsersTable` (Admin) |

---

### 4.5 Class Management (SuperAdmin + Admin)

| Item | Detail |
|------|--------|
| **Routes** | `/dashboard/{role}/classes`, `.../add`, `.../[id]/edit` |
| **API** | `GET/POST /api/classes`, `GET/PUT /api/classes/[id]` |
| **Model** | `models/SchoolClass.ts` |
| **Fields** | `name`, `classCode` (1–99, unique), `sectionCapacity`, `sortOrder`, `isActive` |
| **Features** | List with enrolled student counts; create/edit; deactivate blocked if students enrolled; bootstrap levels 1–12 on first access (`lib/bootstrap-school-classes.ts`) |
| **Components** | `ClassesPanel`, `ClassesTable`, `ClassForm` |

**Business rule:** Cannot deactivate a class that has enrolled students (`CLASS_DEACTIVATE_HAS_STUDENTS_MESSAGE`).

---

### 4.6 Student Management (SuperAdmin + Admin)

| Item | Detail |
|------|--------|
| **Routes** | `/dashboard/{role}/students`, `.../add`, `.../[id]/edit` |
| **API** | `GET/POST /api/students`, `GET/PUT /api/students/[id]`, `GET /api/students/[id]/history` |
| **Model** | `models/Student.ts` |

**Student ID format:** `YYYY` + `CC` (class code, 2 digits) + `SSS` (serial, 3 digits) — e.g. `202605001`

**Fields:**

- Identity: `name`, `nameBn`, `dateOfBirth`, `gender`, `bloodGroup`, `birthRegistrationNumber`
- Parents: `fatherName`, `motherName`, `fatherNid`, `motherNid`, `fatherOccupation`, `motherOccupation`
- Contact: `phone`, `emergencyContactPhone`, `presentAddress`, `permanentAddress`
- Placement: `classId` (ref SchoolClass), `classLevel`, `section`, `roll`, `academicSession`, `admissionDate`
- Status: `isActive`, `createdBy`

**Features:**

- Auto section/roll placement by capacity (`lib/student-placement.ts`)
- Paginated list: search (name, ID, parent names, session year), class/section filters, active/inactive tabs
- Deactivate only (no hard delete)
- Update history modal from audit logs (`lib/student-audit-history.ts`)

**Components:** `StudentsPanel`, `StudentsTable`, `StudentForm`, `StudentUpdateHistoryModal`, `StudentSearchInput`, `StudentFilterResetButton`, `Pagination`

**Unique constraint:** `(academicSession, classLevel, section, roll)`

---

### 4.7 Admit Card v1 (SuperAdmin + Admin + Teacher)

| Item | Detail |
|------|--------|
| **Routes** | `/dashboard/{role}/admit-cards`, `.../[studentId]/preview` |
| **API** | `GET /api/admit-cards/[studentId]/pdf?term=&download=` |

**Exam terms** (`lib/admit-card-terms.ts`):

| Value | Label |
|-------|-------|
| `1st-term` | 1st Term |
| `2nd-term` | 2nd Term |
| `mid-term` | Mid Term |
| `final` | Final |

**Features:**

- URL-synced term selector (`?term=`)
- Active-student list with search, class/section filters (same patterns as students table)
- Per-student preview (iframe) + PDF download
- Bulk download: all active students in a selected class → ZIP via JSZip (`lib/admit-card-bulk-download.ts`)
- PDF template: `components/pdf/admit-card-document.tsx` via `@react-pdf/renderer`
- Download audited as `admit_card.download`

**Teacher access:** Read-only — list students and generate PDFs; no student CRUD.

**Components:** `AdmitCardsPageClient`, `AdmitCardsPanel`, `AdmitCardsTable`, `AdmitCardPreviewPanel`

---

### 4.8 School Settings / School website (SuperAdmin + Admin)

| Item | Detail |
|------|--------|
| **Routes** | `/dashboard/{role}/settings` |
| **API** | `GET/PUT /api/settings` |
| **Model** | `models/SchoolSettings.ts` (singleton) |

**Fields:** `schoolName`, `slogan`, `logoUrl`, `primaryColor`, `secondaryColor`, `contactEmail`, `contactPhone`, `address`, `publicWelcomeText`, `metaDescription`, `defaultSectionCapacity`, `sectionCapacityByClass`

**Public impact:** Homepage branding, about text, contact block, OG metadata (ISR 60s)

**Component:** `SchoolSettingsForm`  
**Server action:** `lib/actions/school-settings.ts`

---

### 4.9 Account settings (all roles)

| Item | Detail |
|------|--------|
| **Route** | `/dashboard/account` |
| **API** | `GET/PATCH /api/users/me`, `PATCH /api/users/[id]/password` (self only) |

**Features:** Name, email, optional 11-digit BD phone, password change modal, toast feedback

**Component:** `AccountSettingsForm`

---

### 4.10 Activity logs (all roles, scoped)

| Item | Detail |
|------|--------|
| **Route** | `/dashboard/activity-logs` |
| **API** | `GET /api/audit-logs` |
| **Model** | `models/AuditLog.ts` — append-only (Mongoose hooks block update/delete) |

**Visibility scope:**

| Role | Sees |
|------|------|
| SuperAdmin | All logs |
| Admin | Logs where `actorRole` is admin or teacher |
| Teacher | Logs where `actorId` matches self |

**Audit action types** (`lib/audit-log-actions.ts`):

| Action | Label |
|--------|-------|
| `auth.login` | Login |
| `auth.logout` | Logout |
| `auth.login_failed` | Failed login |
| `user.create` | User created |
| `user.update` | User updated |
| `user.delete` | User deleted |
| `profile.update` | Profile updated |
| `password.change` | Password changed |
| `theme.update` | Theme updated |
| `settings.update` | Settings updated |
| `email.send` | Email sent |
| `email.failed` | Email failed |
| `message.send` | Message sent |
| `student.create` | Student created |
| `student.update` | Student updated |
| `student.delete` | Student deleted |
| `class.create` | Class created |
| `class.update` | Class updated |
| `admit_card.download` | Admit card downloaded |

**Component:** `ActivityLogsPanel`

---

### 4.11 Public website

| Item | Detail |
|------|--------|
| **Route** | `/` (no login) |
| **Files** | `app/(public)/page.tsx`, `app/(public)/layout.tsx` |
| **Data** | `lib/public-site-queries.ts` (React `cache()` for request dedup) |

**Features:** Settings-driven homepage, welcome/about sections, contact block, SEO metadata, staff login link, theme toggle, ISR revalidate 60s

---

### 4.12 Scaffolded modules (Phase 7 placeholders)

Rendered by `components/dashboard/placeholder-module-page.tsx` at `/dashboard/{role}/module/[slug]`:

| Slug | Label | Roles |
|------|-------|-------|
| `student-attendance` | Student Attendance | superadmin, admin, teacher |
| `student-accounts` | Student Accounts | superadmin, admin |
| `exam-result` | Exam & Result | superadmin, admin, teacher |
| `inventory` | Inventory | superadmin, admin |
| `calendar` | Calendar | superadmin, admin, teacher |
| `class-routine` | Class Routine | superadmin, admin |
| `security-rp` | Security R&P | superadmin |
| `tickets` | Tickets | superadmin, admin |

**Dedicated placeholder pages (not shared component):**

| Route | Notes |
|-------|-------|
| `/dashboard/superadmin/security-users` | Inline “Coming soon” |
| `/dashboard/teacher/routine` | Inline placeholder |
| `/dashboard/teacher/tickets` | Inline placeholder |
| `/dashboard/teacher/profile` | Redirects to `/dashboard/account` |
| `/dashboard/teacher/password` | Legacy redirect to account |

**Student Menu** (`STUDENT_MENU_SLUGS` in `lib/dashboard-modules.ts`):

| Slug | Nav label | Status |
|------|-----------|--------|
| `class-management` | Class List | **Live** → `/dashboard/{role}/classes` |
| `manage-student-id` | Student List | **Live** → `/dashboard/{role}/students` |
| `student-attendance` | Student Attendance | Scaffolded |
| `student-accounts` | Student Accounts | Scaffolded |
| `admit-card` | Admit Card | **Live** → `/dashboard/{role}/admit-cards` |
| `exam-result` | Exam & Result | Scaffolded |

---

### 4.13 Not started (long-term spec, absent from nav/code)

- Online Applications
- Diary Setting
- General Accounts
- Messaging
- HR Menu
- HR Attendance
- Machine Attendance
- Payroll Menu
- Basic Settings (distinct from school website settings)
- `POST /api/upload` (Cloudinary)

---

## 5. API reference

| Endpoint | Methods | Roles | Purpose |
|----------|---------|-------|---------|
| `/api/auth/[...nextauth]` | GET, POST | Public | Auth.js handlers |
| `/api/users` | GET, POST | superadmin, admin | List/create managed users |
| `/api/users/[id]` | PUT, DELETE | superadmin, admin | Update/soft-delete user |
| `/api/users/[id]/password` | PATCH | Self | Change password |
| `/api/users/me` | GET, PATCH | Authenticated | Own profile |
| `/api/users/me/theme` | PATCH | Authenticated | Theme preference |
| `/api/students` | GET, POST | superadmin, admin (GET also teacher) | List/create students |
| `/api/students/[id]` | GET, PUT | superadmin, admin | Get/update student |
| `/api/students/[id]/history` | GET | superadmin, admin | Student audit history |
| `/api/classes` | GET, POST | superadmin, admin | List/create classes |
| `/api/classes/[id]` | GET, PUT | superadmin, admin | Get/update class |
| `/api/settings` | GET, PUT | superadmin, admin | School settings |
| `/api/audit-logs` | GET | All (scoped) | Activity logs |
| `/api/admit-cards/[studentId]/pdf` | GET | superadmin, admin, teacher | PDF generation |

**Students list query params:** `page`, `limit`, `search`, `classLevel`, `section`, `academicSession`, `isActive`

**Classes list query params:** `active=true` (optional filter)

**Admit card PDF query params:** `term` (required), `download` (optional, triggers attachment)

---

## 6. Data model reference

| Collection | Model file | Key fields & relationships |
|------------|------------|---------------------------|
| `users` | `models/User.ts` | `name`, `email` (unique), `password` (bcrypt), `role`, `phone` (11 digits), `isActive`, `createdBy` → User, `themePreference`, `lastLogin` |
| `students` | `models/Student.ts` | `studentId` (unique), `classId` → SchoolClass, `classLevel`, `section`, `roll`, `academicSession`, `createdBy` → User; unique index on `(academicSession, classLevel, section, roll)`; text index on name, studentId, fatherName |
| `schoolclasses` | `models/SchoolClass.ts` | `name`, `classCode` (1–99, unique), `sectionCapacity`, `sortOrder`, `isActive` |
| `schoolsettings` | `models/SchoolSettings.ts` | Singleton: branding, contact, SEO, section capacity defaults |
| `auditlogs` | `models/AuditLog.ts` | `actorId` → User, `action`, `summary`, `target`, `visibility`, immutable |

**Relationships diagram:**

```
User ──createdBy──► User (self-ref)
User ◄──createdBy── Student
SchoolClass ◄──classId── Student
Student.classLevel ≈ SchoolClass.classCode (correlated; used for ID segment + queries)
AuditLog ──actorId──► User
SchoolSettings (singleton, no FKs)
```

**Not yet modeled:** Attendance, Ticket, Exam, Fee/Accounts, HR entities

---

## 7. Route inventory

### Public & auth

| Path | Type | Purpose |
|------|------|---------|
| `/` | page | Public school homepage |
| `/login` | page | Staff credentials login |

### Dashboard — shared

| Path | Type | Purpose |
|------|------|---------|
| `/dashboard` | page | Role-based redirect hub |
| `/dashboard/account` | page | Account settings (all roles) |
| `/dashboard/activity-logs` | page | Audit log viewer (role-scoped) |

### SuperAdmin

| Path | Purpose |
|------|---------|
| `/dashboard/superadmin` | Dashboard with stats |
| `/dashboard/superadmin/admins` | Admin list |
| `/dashboard/superadmin/admins/add` | Create admin |
| `/dashboard/superadmin/admins/[id]/edit` | Edit admin |
| `/dashboard/superadmin/teachers` | Teacher list |
| `/dashboard/superadmin/teachers/add` | Create teacher |
| `/dashboard/superadmin/teachers/[id]/edit` | Edit teacher |
| `/dashboard/superadmin/security-users` | Placeholder |
| `/dashboard/superadmin/students` | Student list |
| `/dashboard/superadmin/students/add` | Register student |
| `/dashboard/superadmin/students/[id]/edit` | Edit student |
| `/dashboard/superadmin/classes` | Class list |
| `/dashboard/superadmin/classes/add` | Add class |
| `/dashboard/superadmin/classes/[id]/edit` | Edit class |
| `/dashboard/superadmin/admit-cards` | Admit card generator |
| `/dashboard/superadmin/admit-cards/[studentId]/preview` | Admit card preview |
| `/dashboard/superadmin/settings` | School settings |
| `/dashboard/superadmin/module/[slug]` | Placeholder modules |

### Admin

| Path | Purpose |
|------|---------|
| `/dashboard/admin` | Dashboard with teacher count |
| `/dashboard/admin/teachers` | Teacher management |
| `/dashboard/admin/teachers/add` | Create teacher |
| `/dashboard/admin/teachers/[id]/edit` | Edit teacher |
| `/dashboard/admin/students` | Student list |
| `/dashboard/admin/students/add` | Register student |
| `/dashboard/admin/students/[id]/edit` | Edit student |
| `/dashboard/admin/classes` | Class list |
| `/dashboard/admin/classes/add` | Add class |
| `/dashboard/admin/classes/[id]/edit` | Edit class |
| `/dashboard/admin/admit-cards` | Admit card generator |
| `/dashboard/admin/admit-cards/[studentId]/preview` | Admit card preview |
| `/dashboard/admin/settings` | School settings |
| `/dashboard/admin/module/[slug]` | Placeholder modules |

### Teacher

| Path | Purpose |
|------|---------|
| `/dashboard/teacher` | Dashboard (placeholder stat cards) |
| `/dashboard/teacher/admit-cards` | Admit card generator |
| `/dashboard/teacher/admit-cards/[studentId]/preview` | Admit card preview |
| `/dashboard/teacher/routine` | Placeholder |
| `/dashboard/teacher/tickets` | Placeholder |
| `/dashboard/teacher/profile` | Redirect → account |
| `/dashboard/teacher/password` | Legacy redirect → account |
| `/dashboard/teacher/module/[slug]` | Placeholder modules |

---

## 8. lib/ module index

### Core / infrastructure

| File | Purpose |
|------|---------|
| `db.ts` | Mongoose singleton connection to `school-db` |
| `auth.ts` | NextAuth config (credentials, JWT callbacks, login audit) |
| `roles.ts` | `ROLES`, `UserRole` constants |
| `auth-roles.ts` | Role-based API permission helpers |
| `constants.ts` | Dashboard navigation per role, `DASHBOARD_NAV` |
| `site-url.ts` | Base URL from env |
| `email.ts` | Nodemailer wrapper + audit on send/fail (**lib exists; no app callers yet**) |

### Dashboard / UI helpers

| File | Purpose |
|------|---------|
| `dashboard-modules.ts` | Placeholder module slugs, `STUDENT_MENU_SLUGS`, nav href builders |
| `ui-theme.ts` | Light/dark theme preferences and storage keys |
| `theme-boot-script.ts` | Inline script to apply theme before paint |
| `pagination.ts` | Pagination UI helpers (`buildPaginationItems`, `clampPage`, etc.) |

### Users

| File | Purpose |
|------|---------|
| `user-mutations.ts` | CRUD for admin/teacher accounts |
| `user-password.ts` | Password change with current-password check |
| `user-phone.ts` | 11-digit BD phone validation |

### Students

| File | Purpose |
|------|---------|
| `student-query.ts` | Paginated student list + `getStudentById` |
| `student-mutations.ts` | Student CRUD + audit + `StudentSummary` DTO |
| `student-schemas.ts` | Zod validation for create/update |
| `student-id.ts` | ID format `YYYYCCSSS`, serial generation |
| `student-placement.ts` | Auto section/roll by capacity |
| `student-class-levels.ts` | Form enums: class levels, sections, gender, blood group |
| `student-search.ts` | Search input normalization |
| `student-display.ts` | Display formatting (age, admission date) |
| `student-field-labels.ts` | Human-readable field names |
| `student-audit-history.ts` | Per-student change history from audit logs |
| `nid-number.ts` | NID / birth registration number validation |

### Classes

| File | Purpose |
|------|---------|
| `class-query.ts` | Class listing with student counts |
| `class-mutations.ts` | Class CRUD + deactivate guard |
| `class-schemas.ts` | Zod validation |
| `class-messages.ts` | Business rule error messages |
| `bootstrap-school-classes.ts` | Seed classes 1–12 from settings on first access |

### Section capacity

| File | Purpose |
|------|---------|
| `school-section-capacity.constants.ts` | Capacity constants and form parsing |
| `school-section-capacity.ts` | DB-backed capacity lookup |

### Admit cards

| File | Purpose |
|------|---------|
| `admit-card-schemas.ts` | PDF query param validation |
| `admit-card-terms.ts` | Exam term enums and labels |
| `admit-card-url.ts` | URL and filename builders |
| `admit-card-preview.ts` | Preview page data loader |
| `admit-card-pdf.ts` | PDF generation via react-pdf |
| `admit-card-bulk-download.ts` | Client-side bulk ZIP download |

### Audit logs

| File | Purpose |
|------|---------|
| `audit-log-actions.ts` | Action enum and labels |
| `audit-log.ts` | Write-side logging, `sessionToActor`, `getClientMeta` |
| `audit-log-query.ts` | Role-scoped read filters |
| `audit-log-read.ts` | Paginated audit log queries |

### Public site & server actions

| File | Purpose |
|------|---------|
| `public-site-queries.ts` | Cached settings for public pages |
| `actions/school-settings.ts` | Server action: upsert settings + revalidate |

---

## 9. UI component inventory

### Dashboard shell & navigation

| Component | Purpose |
|-----------|---------|
| `sidebar-nav.tsx` | Role-filtered sidebar from `DASHBOARD_NAV` |
| `mobile-sidebar.tsx` | Mobile drawer menu |
| `sidebar-account-profile.tsx` | Sidebar footer — user info, link to account |
| `scrollable-pane.tsx` | Overflow scroll helpers |

### Feature panels & tables

| Component | Module |
|-----------|--------|
| `users-table.tsx` | User management |
| `admin-teacher-users-panel.tsx` | Admin teacher list wrapper |
| `students-panel.tsx` | Student list shell |
| `students-table.tsx` | Student list with filters/tabs |
| `student-form.tsx` | Create/edit student |
| `student-update-history-modal.tsx` | Student audit history |
| `classes-panel.tsx` | Class list shell |
| `classes-table.tsx` | Class list |
| `class-form.tsx` | Create/edit class |
| `admit-cards-page-client.tsx` | URL-synced term wrapper |
| `admit-cards-panel.tsx` | Term picker + table |
| `admit-cards-table.tsx` | Student list + bulk download |
| `admit-card-preview-panel.tsx` | PDF preview iframe |
| `school-settings-form.tsx` | School branding settings |
| `account-settings-form.tsx` | Profile + password modal |
| `activity-logs-panel.tsx` | Audit log table |
| `placeholder-module-page.tsx` | “Coming soon” placeholder |

### Shared filters & inputs

| Component | Used by |
|-----------|---------|
| `student-search-input.tsx` | Students table, admit cards table |
| `student-filter-reset-button.tsx` | Students table, admit cards table |

### Form infrastructure

| Component | Purpose |
|-----------|---------|
| `form-fields.tsx` | Re-exports form card, inputs, selects, date picker, actions |
| `ui/form-card.tsx` | Form section card |
| `ui/form-actions.tsx` | Submit + cancel row |
| `ui/input-field.tsx` | Text input |
| `ui/select-field.tsx` | Select dropdown |
| `ui/textarea-field.tsx` | Textarea |
| `ui/date-picker-field.tsx` | Date picker |
| `ui/field-label.tsx` | Field label |

### UI primitives

| Component | Purpose |
|-----------|---------|
| `ui/data-table.tsx` | Responsive table with empty state |
| `ui/pagination.tsx` | Page navigation |
| `ui/confirm-dialog.tsx` | Activate/deactivate confirmations |
| `ui/skeleton.tsx` | Loading skeletons |

### PDF

| Component | Purpose |
|-----------|---------|
| `components/pdf/admit-card-document.tsx` | react-pdf admit card template |

### Providers (non-dashboard)

| Component | Purpose |
|-----------|---------|
| `providers/auth-session-provider.tsx` | NextAuth session context |
| `providers/app-toaster.tsx` | Global react-hot-toast |
| `providers/app-chrome.tsx` | Theme sync on `<html>` |
| `theme/theme-preference-select.tsx` | Light/dark toggle |

---

## 10. Dependencies: installed vs wired

| Package | Status |
|---------|--------|
| `next`, `react`, `mongoose`, `next-auth`, `zod`, `bcryptjs` | **Active** — core stack |
| `@react-pdf/renderer`, `jszip` | **Active** — admit card PDF + bulk ZIP |
| `react-hot-toast`, `lucide-react`, `date-fns` | **Active** — UI feedback, icons, dates |
| `react-hook-form`, `@hookform/resolvers` | **Active** — forms |
| `nodemailer` | **Lib only** — `sendSchoolEmail` in `lib/email.ts`, no callers in app |
| `cloudinary`, `next-cloudinary` | **Not wired** — no upload route or UI |
| `recharts` | **Not wired** — no charts in app |
| `@tiptap/react`, `@tiptap/starter-kit` | **Not wired** — no rich text editor |
| `@tanstack/react-table` | **Not wired** — custom `DataTable` used instead |
| `axios` | **Not wired** — native `fetch` used |

---

## 11. Environment & operations

### Environment variables (from `.env.example`)

| Variable | Purpose |
|----------|---------|
| `MONGODB_URI` | MongoDB connection string |
| `AUTH_SECRET` | Auth.js JWT secret (or `NEXTAUTH_SECRET`) |
| `NEXTAUTH_URL` | App URL for Auth.js callbacks |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary (not wired) |
| `CLOUDINARY_API_KEY` | Cloudinary (not wired) |
| `CLOUDINARY_API_SECRET` | Cloudinary (not wired) |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` | SMTP (lib ready, not called) |

### npm scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `next dev` | Development server |
| `build` | `next build` | Production build |
| `start` | `next start` | Production server |
| `lint` | `eslint` | Lint |
| `seed` | `tsx scripts/seed.ts` | Seed SuperAdmin user |

### Initial setup

```bash
cp .env.example .env.local
npm install
npm run seed    # superadmin@school.com / Admin@1234
npm run dev
```

- Public site: `http://localhost:3000`
- Staff login: `http://localhost:3000/login`

---

## 12. Completion summary for game-planning

### Done (ship-ready)

Authentication, dashboard shell, user management (admins + teachers), class management, student management, admit cards v1, school settings, public website, account settings, activity logs, theme system.

### Scaffolded (nav exists, “Coming soon” UI)

Student Attendance, Student Accounts, Exam & Result, Inventory, Calendar, Class Routine, Security R&P, Tickets, Security Users.

### Not started (in spec, no code)

Online Applications, Diary Setting, General Accounts, Messaging, HR Menu, HR Attendance, Machine Attendance, Payroll Menu, Basic Settings, Cloudinary upload.

### Infrastructure debt (before many future modules)

1. **Cloudinary upload** — deps installed; need `/api/upload` + UI
2. **Email integration** — `lib/email.ts` ready; wire into messaging/notifications
3. **Error/empty states** — partial across live modules; not universal
4. **MongoDB indexes** — basic indexes on Student/Class; full audit recommended
5. **Production auth** — ensure stable `AUTH_SECRET` in production
6. **Teacher role expansion** — currently admit-cards-only beyond account/logs

### Suggested game-plan decision points

1. **Priority order** of scaffolded modules (Attendance → Exam → Routine → Tickets is a common school flow)
2. **Defer or add** missing nav items (HR, Messaging, General Accounts)
3. **Shared foundations first** — upload, email, notifications before feature modules that need them
4. **Teacher capabilities** — which modules should teachers write to vs read-only
5. **Data model additions** — Attendance, Exam, Fee entities will need new Mongoose models

---

*This document reflects the repo as-built. Update it when modules ship or status changes.*
