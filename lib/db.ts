import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";

type D1Binding = ConstructorParameters<typeof PrismaD1>[0];
const clients = new WeakMap<object, PrismaClient>();

/** Resolve the request-scoped Cloudflare D1 binding and reuse its Prisma client. */
export function getDb(): PrismaClient {
  const { env } = getCloudflareContext();
  const binding = (env as unknown as { DB?: D1Binding }).DB;
  if (!binding) throw new Error("Cloudflare D1 binding DB is not configured");
  const key = binding as object;
  let client = clients.get(key);
  if (!client) {
    client = new PrismaClient({ adapter: new PrismaD1(binding) });
    clients.set(key, client);
  }
  return client;
}
