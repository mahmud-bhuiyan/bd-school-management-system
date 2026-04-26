import dns from "node:dns";
import path from "node:path";
import { config as loadEnv } from "dotenv";
import { connectDB } from "../lib/db";
import { User } from "../models/User";

function bootstrapEnv() {
  dns.setDefaultResultOrder("ipv4first");
  dns.setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1"]);
  const root = process.cwd();
  loadEnv({ path: path.join(root, ".env") });
  loadEnv({ path: path.join(root, ".env.local"), override: true });
}

async function seed() {
  bootstrapEnv();
  await connectDB();

  const existing = await User.findOne({ email: "superadmin@school.com" });
  if (existing) {
    console.log("SuperAdmin already exists.");
    process.exit(0);
  }

  await User.create({
    name: "Super Admin",
    email: "superadmin@school.com",
    password: "Admin@1234",
    role: "superadmin",
    isActive: true,
  });

  console.log("SuperAdmin seeded: superadmin@school.com / Admin@1234");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
