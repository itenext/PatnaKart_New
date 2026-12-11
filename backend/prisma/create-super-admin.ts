
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;
const name = process.env.ADMIN_NAME?.trim();
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!connectionString || !name || !email || !password) {
  throw new Error("Required database or admin environment variables are missing.");
}

if (password.length < 12) {
  throw new Error("Password must contain at least 12 characters.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  const passwordHash = await bcrypt.hash(password, 12);

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser && existingUser.role !== "SUPER_ADMIN") {
    throw new Error(
      "This email already belongs to a non-admin user. Choose another email.",
    );
  }

  if (existingUser) {
    await prisma.user.update({
      where: { email },
      data: {
        name,
        passwordHash,
        role: "SUPER_ADMIN",
        isActive: true,
      },
    });
    console.log("Existing Super Admin account updated successfully.");
  } else {
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "SUPER_ADMIN",
        isActive: true,
      },
    });
    console.log("Super Admin account created successfully.");
  }

  console.log(`Admin email: ${email}`);
}

main()
  .catch((error) => {
    console.error("Super Admin setup failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
