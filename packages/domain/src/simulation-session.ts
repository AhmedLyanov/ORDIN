export type SimulationSessionStatus =
  | "ACTIVE"
  | "EXPIRED"
  | "TERMINATED";

export interface SimulationSession {
  id: string;
  projectId: string;
  tokenHash: string;
  status: SimulationSessionStatus;
  expiresAt: Date;
  terminatedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSimulationSessionInput {
  projectId: string;
  tokenHash: string;
  expiresAt: Date;
}

export function createSimulationSession(
  input: CreateSimulationSessionInput,
): SimulationSession {
  if (!input.projectId.trim()) {
    throw new Error("Simulation session project ID is required");
  }

  if (!input.tokenHash.trim()) {
    throw new Error("Simulation session token hash is required");
  }

  if (!(input.expiresAt instanceof Date) || Number.isNaN(input.expiresAt.getTime())) {
    throw new Error("Simulation session expiration date is invalid");
  }

  if (input.expiresAt <= new Date()) {
    throw new Error("Simulation session expiration must be in the future");
  }

  const now = new Date();

  return {
    id: crypto.randomUUID(),
    projectId: input.projectId,
    tokenHash: input.tokenHash,
    status: "ACTIVE",
    expiresAt: input.expiresAt,
    terminatedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}