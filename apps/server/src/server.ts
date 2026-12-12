
import Fastify from "fastify";
import cors from "@fastify/cors";
import { disconnectDatabase, prisma } from "@ordin/database";
import dotenv from "dotenv";
import { resolve } from "node:path";

dotenv.config({
  path: resolve(import.meta.dirname, "../../../.env"),
});
const server = Fastify({
  logger: true,
});

await server.register(cors, {
  origin: "http://localhost:3000",
});

server.addHook("onClose", async () => {
  await disconnectDatabase();
});

server.get("/health", async () => {
  return {
    status: "ok",
    service: "ordin-server",
    timestamp: new Date().toISOString(),
  };
});

server.get("/health/database", async (_request, reply) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return {
      status: "ok",
      database: "connected",
    };
  } catch (error) {
    server.log.error(error);

    return reply.status(503).send({
      status: "error",
      database: "disconnected",
    });
  }
});

const start = async () => {
  try {
    await server.listen({
      port: 4000,
      host: "0.0.0.0",
    });
  } catch (error) {
    server.log.error(error);
    await server.close();
    process.exitCode = 1;
  }
};

await start();
