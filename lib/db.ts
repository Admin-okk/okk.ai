import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cache } from "react";

/** One Prisma client per incoming request, bound to the request's D1 handle. */
export const getDb = cache(() => {
  const { env } = getCloudflareContext();
  const binding = (env as unknown as { DB: ConstructorParameters<typeof PrismaD1>[0] }).DB;
  if (!binding) throw new Error("Cloudflare D1 binding DB is not configured");
  return new PrismaClient({ adapter: new PrismaD1(binding) });
});
