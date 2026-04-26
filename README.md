# BD School Management System

Single-school admin app (Next.js, MongoDB, Auth.js). **Canonical product and build spec:** [docs/SCHOOL_MANAGEMENT_FULL_PROJECT_PLAN.md](docs/SCHOOL_MANAGEMENT_FULL_PROJECT_PLAN.md).

## Quick start

```bash
cp .env.example .env.local   # then edit values
npm install
npm run seed                 # superadmin@school.com / Admin@1234 (after DB is ready)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public school site. Staff: [/login](http://localhost:3000/login).

## Repo notes

- Cursor / Next.js agent hints: [AGENTS.md](AGENTS.md)
