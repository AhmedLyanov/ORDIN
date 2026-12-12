export type ScenarioStepType = "RESPONSE" | "ERROR";

export interface ScenarioStep {
  id: string;
  scenarioId: string;
  name: string;
  order: number;
  type: ScenarioStepType;
  statusCode: number;
  responseHeaders: Record<string, string> | null;
  responseBody: Record<string, unknown> | unknown[] | null;
  delayMs: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateScenarioStepInput {
  scenarioId: string;
  name: string;
  order: number;
  type?: ScenarioStepType;
  statusCode?: number;
  responseHeaders?: Record<string, string>;
  responseBody?: Record<string, unknown> | unknown[] | null;
  delayMs?: number;
}

export function createScenarioStep(
  input: CreateScenarioStepInput,
): ScenarioStep {
  const name = input.name.trim();

  if (!input.scenarioId.trim()) {
    throw new Error("Scenario ID is required");
  }

  if (!name) {
    throw new Error("Scenario step name is required");
  }

  if (!Number.isInteger(input.order) || input.order < 1) {
    throw new Error("Scenario step order must be a positive integer");
  }

  const statusCode = input.statusCode ?? 200;

  if (!Number.isInteger(statusCode) || statusCode < 100 || statusCode > 599) {
    throw new Error("HTTP status code must be between 100 and 599");
  }

  const delayMs = input.delayMs ?? 0;

  if (!Number.isInteger(delayMs) || delayMs < 0) {
    throw new Error("Delay must be a non-negative integer");
  }

  const now = new Date();

  return {
    id: crypto.randomUUID(),
    scenarioId: input.scenarioId,
    name,
    order: input.order,
    type: input.type ?? "RESPONSE",
    statusCode,
    responseHeaders: input.responseHeaders ?? null,
    responseBody: input.responseBody ?? null,
    delayMs,
    createdAt: now,
    updatedAt: now,
  };
}