import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_INITIAL_PASSWORD;
  if (adminEmail && password && password.length >= 16) {
    await db.user.upsert({
      where: { email: adminEmail },
      update: { role: "ADMIN" },
      create: { email: adminEmail, name: "OKK Administrator", passwordHash: await hash(password, 12), role: "ADMIN" }
    });
    console.info("Administrator account ensured:", adminEmail);
  } else {
    console.info("Admin promotion skipped: set ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD (16+ characters) before seeding.");
  }
  const category = await db.docCategory.upsert({
    where: { slug: "getting-started" },
    update: {},
    create: { name: "Getting started", slug: "getting-started", sortOrder: 1 }
  });
  console.info("Seed category ensured:", category.slug);
}

main().finally(async () => db.$disconnect());