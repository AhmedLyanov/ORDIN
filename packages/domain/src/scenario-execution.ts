export type ScenarioExecutionStatus =
  | "RUNNING"
  | "COMPLETED"
  | "FAILED";

export interface ScenarioExecution {
  id: string;
  projectId: string;
  simulationSessionId: string;
  scenarioId: string;
  status: ScenarioExecutionStatus;
  currentStepOrder: number;
  startedAt: Date;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateScenarioExecutionInput {
  projectId: string;
  simulationSessionId: string;
  scenarioId: string;
}

export function createScenarioExecution(
  input: CreateScenarioExecutionInput,
): ScenarioExecution {
  if (!input.projectId.trim()) {
    throw new Error("Project ID is required");
  }

  if (!input.simulationSessionId.trim()) {
    throw new Error("Simulation session ID is required");
  }

  if (!input.scenarioId.trim()) {
    throw new Error("Scenario ID is required");
  }

  const now = new Date();

  return {
    id: crypto.randomUUID(),
    projectId: input.projectId,
    simulationSessionId: input.simulationSessionId,
    scenarioId: input.scenarioId,
    status: "RUNNING",
    currentStepOrder: 1,
    startedAt: now,
    completedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}