
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";
import dotenv from "dotenv";
import { resolve } from "node:path";
import { ProjectRepository } from "./repositories/project.repository.js";

dotenv.config({
  path: resolve(import.meta.dirname, "../../../.env"),
});

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not defined");
}

const adapter = new PrismaPg({
  connectionString,
});

export const prisma = new PrismaClient({
  adapter,
});

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}

export { ProjectRepository };

export const projectRepository = new ProjectRepository(prisma);
