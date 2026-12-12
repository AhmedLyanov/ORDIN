export type ScenarioStatus = "ACTIVE" | "DISABLED";

export interface Scenario {
  id: string;
  projectId: string;
  endpointId: string;
  name: string;
  description: string | null;
  isDefault: boolean;
  status: ScenarioStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateScenarioInput {
  projectId: string;
  endpointId: string;
  name: string;
  description?: string;
  isDefault?: boolean;
}

export function createScenario(input: CreateScenarioInput): Scenario {
  const name = input.name.trim();

  if (!input.projectId.trim()) {
    throw new Error("Scenario project ID is required");
  }

  if (!input.endpointId.trim()) {
    throw new Error("Scenario endpoint ID is required");
  }

  if (!name) {
    throw new Error("Scenario name is required");
  }

  const now = new Date();

  return {
    id: crypto.randomUUID(),
    projectId: input.projectId,
    endpointId: input.endpointId,
    name,
    description: input.description?.trim() || null,
    isDefault: input.isDefault ?? false,
    status: "ACTIVE",
    createdAt: now,
    updatedAt: now,
  };
}