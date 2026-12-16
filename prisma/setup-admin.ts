import "dotenv/config";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/security";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be set before running admin setup.");
}

const pool = new Pool({ connectionString });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  let email = process.env.ADMIN_EMAIL?.trim() || "";
  let name = process.env.ADMIN_NAME?.trim() || "Portfolio Administrator";
  let password = process.env.ADMIN_INITIAL_PASSWORD || "";

  if (!email || !password) {
    const rl = readline.createInterface({ input, output });
    try {
      if (!email) {
        email = (await rl.question("Admin email: ")).trim();
      }
      if (!process.env.ADMIN_NAME) {
        const enteredName = (
          await rl.question("Admin display name (default: Portfolio Administrator): ")
        ).trim();
        if (enteredName) name = enteredName;
      }
      if (!password) {
        password = await rl.question(
          "Admin password (min 12 chars, mixed case + number/symbol): "
        );
      }
    } finally {
      rl.close();
    }
  }

  if (!email || !email.includes("@")) {
    throw new Error("A valid email address is required.");
  }
  if (password.length < 12) {
    throw new Error("Password must be at least 12 characters long.");
  }

  const passwordHash = await hashPassword(password);
  const existing = await prisma.adminUser.findUnique({ where: { email } });

  if (existing) {
    await prisma.adminUser.update({
      where: { email },
      data: { name, passwordHash },
    });
    console.log(`Updated administrator account for ${email}.`);
  } else {
    await prisma.adminUser.create({
      data: { email, name, passwordHash },
    });
    console.log(`Created administrator account for ${email}.`);
  }
}

main()
  .catch((err) => {
    console.error("Admin setup failed:", err.message || err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
