# BD School Management System

Next.js, MongoDB, Auth.js — single-school admin + public site. **[Full spec](docs/SCHOOL_MANAGEMENT_FULL_PROJECT_PLAN.md)** · **[Current status & modules](docs/PROJECT_STATUS_AND_MODULES.md)** · **[AGENTS.md](AGENTS.md)** (Cursor / Next.js notes)

## Quick start

```bash
cp .env.example .env.local   # set MONGODB_URI, AUTH_SECRET, etc.
npm install
npm run seed                 # superadmin@school.com / Admin@1234
npm run dev
```

- Public: [localhost:3000](http://localhost:3000)  
- Staff: [localhost:3000/login](http://localhost:3000/login)
