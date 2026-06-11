import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const getDbInstance = () => {
  const url = process.env.DATABASE_URL;
  if (!url || url.includes("localhost:5432/mydb") || url.trim() === "") {
    return null;
  }
  try {
    const pool = new pg.Pool({ connectionString: url });
    const adapter = new PrismaPg(pool);
    return new PrismaClient({ adapter });
  } catch (error) {
    console.error("Error creating Prisma Client with adapter pg:", error);
    return null;
  }
};

declare global {
  var prismaGlobal: ReturnType<typeof getDbInstance>;
}

export const db = globalThis.prismaGlobal ?? getDbInstance();

if (process.env.NODE_ENV !== "production") {
  globalThis.prismaGlobal = db;
}
export type PrismaClientInstance = ReturnType<typeof getDbInstance>;
