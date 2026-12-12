-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'DISABLED');

-- CreateEnum
CREATE TYPE "HttpMethod" AS ENUM ('GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD');

-- CreateEnum
CREATE TYPE "SimulationSessionStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'TERMINATED');

-- CreateEnum
CREATE TYPE "ScenarioExecutionStatus" AS ENUM ('RUNNING', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "ScenarioStepType" AS ENUM ('RESPONSE', 'ERROR');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_sessions" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" VARCHAR(255) NOT NULL,
    "userAgent" TEXT,
    "ipAddress" VARCHAR(45),
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "lastUsedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "endpoints" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "path" VARCHAR(500) NOT NULL,
    "method" "HttpMethod" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "endpoints_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scenarios" (
    "id" UUID NOT NULL,
    "endpointId" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "description" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "scenarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scenario_steps" (
    "id" UUID NOT NULL,
    "scenarioId" UUID NOT NULL,
    "order" INTEGER NOT NULL,
    "type" "ScenarioStepType" NOT NULL DEFAULT 'RESPONSE',
    "statusCode" INTEGER NOT NULL DEFAULT 200,
    "responseBody" JSONB NOT NULL,
    "responseHeaders" JSONB,
    "delayMs" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "scenario_steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "simulation_sessions" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "tokenHash" VARCHAR(255) NOT NULL,
    "status" "SimulationSessionStatus" NOT NULL DEFAULT 'ACTIVE',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "terminatedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "simulation_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scenario_executions" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "simulationSessionId" UUID NOT NULL,
    "scenarioId" UUID NOT NULL,
    "status" "ScenarioExecutionStatus" NOT NULL DEFAULT 'RUNNING',
    "currentStepOrder" INTEGER NOT NULL DEFAULT 1,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "scenario_executions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "request_logs" (
    "id" UUID NOT NULL,
    "projectId" UUID NOT NULL,
    "endpointId" UUID,
    "simulationSessionId" UUID,
    "scenarioExecutionId" UUID,
    "method" VARCHAR(10) NOT NULL,
    "path" VARCHAR(500) NOT NULL,
    "statusCode" INTEGER NOT NULL,
    "latencyMs" INTEGER NOT NULL,
    "requestHeaders" JSONB,
    "requestBody" JSONB,
    "responseHeaders" JSONB,
    "responseBody" JSONB,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "request_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "auth_sessions_tokenHash_key" ON "auth_sessions"("tokenHash");

-- CreateIndex
CREATE INDEX "auth_sessions_userId_idx" ON "auth_sessions"("userId");

-- CreateIndex
CREATE INDEX "auth_sessions_expiresAt_idx" ON "auth_sessions"("expiresAt");

-- CreateIndex
CREATE INDEX "projects_userId_idx" ON "projects"("userId");

-- CreateIndex
CREATE INDEX "endpoints_projectId_idx" ON "endpoints"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "endpoints_id_projectId_key" ON "endpoints"("id", "projectId");

-- CreateIndex
CREATE UNIQUE INDEX "endpoints_projectId_method_path_key" ON "endpoints"("projectId", "method", "path");

-- CreateIndex
CREATE INDEX "scenarios_endpointId_idx" ON "scenarios"("endpointId");

-- CreateIndex
CREATE INDEX "scenarios_projectId_idx" ON "scenarios"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "scenarios_id_projectId_key" ON "scenarios"("id", "projectId");

-- CreateIndex
CREATE UNIQUE INDEX "scenarios_endpointId_name_key" ON "scenarios"("endpointId", "name");

-- CreateIndex
CREATE INDEX "scenario_steps_scenarioId_idx" ON "scenario_steps"("scenarioId");

-- CreateIndex
CREATE UNIQUE INDEX "scenario_steps_scenarioId_order_key" ON "scenario_steps"("scenarioId", "order");

-- CreateIndex
CREATE UNIQUE INDEX "simulation_sessions_tokenHash_key" ON "simulation_sessions"("tokenHash");

-- CreateIndex
CREATE INDEX "simulation_sessions_projectId_idx" ON "simulation_sessions"("projectId");

-- CreateIndex
CREATE INDEX "simulation_sessions_status_expiresAt_idx" ON "simulation_sessions"("status", "expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "simulation_sessions_id_projectId_key" ON "simulation_sessions"("id", "projectId");

-- CreateIndex
CREATE INDEX "scenario_executions_projectId_idx" ON "scenario_executions"("projectId");

-- CreateIndex
CREATE INDEX "scenario_executions_scenarioId_idx" ON "scenario_executions"("scenarioId");

-- CreateIndex
CREATE UNIQUE INDEX "scenario_executions_simulationSessionId_scenarioId_key" ON "scenario_executions"("simulationSessionId", "scenarioId");

-- CreateIndex
CREATE INDEX "request_logs_projectId_createdAt_idx" ON "request_logs"("projectId", "createdAt");

-- CreateIndex
CREATE INDEX "request_logs_endpointId_createdAt_idx" ON "request_logs"("endpointId", "createdAt");

-- CreateIndex
CREATE INDEX "request_logs_simulationSessionId_createdAt_idx" ON "request_logs"("simulationSessionId", "createdAt");

-- CreateIndex
CREATE INDEX "request_logs_scenarioExecutionId_idx" ON "request_logs"("scenarioExecutionId");

-- AddForeignKey
ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "endpoints" ADD CONSTRAINT "endpoints_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scenarios" ADD CONSTRAINT "scenarios_endpointId_projectId_fkey" FOREIGN KEY ("endpointId", "projectId") REFERENCES "endpoints"("id", "projectId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scenario_steps" ADD CONSTRAINT "scenario_steps_scenarioId_fkey" FOREIGN KEY ("scenarioId") REFERENCES "scenarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "simulation_sessions" ADD CONSTRAINT "simulation_sessions_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scenario_executions" ADD CONSTRAINT "scenario_executions_simulationSessionId_projectId_fkey" FOREIGN KEY ("simulationSessionId", "projectId") REFERENCES "simulation_sessions"("id", "projectId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scenario_executions" ADD CONSTRAINT "scenario_executions_scenarioId_projectId_fkey" FOREIGN KEY ("scenarioId", "projectId") REFERENCES "scenarios"("id", "projectId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_logs" ADD CONSTRAINT "request_logs_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_logs" ADD CONSTRAINT "request_logs_endpointId_fkey" FOREIGN KEY ("endpointId") REFERENCES "endpoints"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_logs" ADD CONSTRAINT "request_logs_simulationSessionId_fkey" FOREIGN KEY ("simulationSessionId") REFERENCES "simulation_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_logs" ADD CONSTRAINT "request_logs_scenarioExecutionId_fkey" FOREIGN KEY ("scenarioExecutionId") REFERENCES "scenario_executions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
