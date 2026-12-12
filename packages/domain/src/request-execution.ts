export interface RequestExecution {
  id: string;
  projectId: string;
  endpointId: string | null;
  simulationSessionId: string | null;
  scenarioExecutionId: string | null;

  method: string;
  path: string;

  requestHeaders: Record<string, string>;
  requestBody: unknown | null;

  responseStatus: number;
  responseHeaders: Record<string, string>;
  responseBody: unknown | null;

  latencyMs: number;
  createdAt: Date;
}

export interface CreateRequestExecutionInput {
  projectId: string;
  endpointId?: string;
  simulationSessionId?: string;
  scenarioExecutionId?: string;

  method: string;
  path: string;

  requestHeaders?: Record<string, string>;
  requestBody?: unknown;

  responseStatus: number;
  responseHeaders?: Record<string, string>;
  responseBody?: unknown;

  latencyMs: number;
}

export function createRequestExecution(
  input: CreateRequestExecutionInput,
): RequestExecution {
  if (!input.projectId.trim()) {
    throw new Error("Project ID is required");
  }

  if (!input.method.trim()) {
    throw new Error("HTTP method is required");
  }

  if (!input.path.startsWith("/")) {
    throw new Error("Request path must start with '/'");
  }

  if (
    !Number.isInteger(input.responseStatus) ||
    input.responseStatus < 100 ||
    input.responseStatus > 599
  ) {
    throw new Error("HTTP response status must be between 100 and 599");
  }

  if (!Number.isFinite(input.latencyMs) || input.latencyMs < 0) {
    throw new Error("Request latency must be a non-negative number");
  }

  return {
    id: crypto.randomUUID(),
    projectId: input.projectId,
    endpointId: input.endpointId ?? null,
    simulationSessionId: input.simulationSessionId ?? null,
    scenarioExecutionId: input.scenarioExecutionId ?? null,
    method: input.method.toUpperCase(),
    path: input.path,
    requestHeaders: input.requestHeaders ?? {},
    requestBody: input.requestBody ?? null,
    responseStatus: input.responseStatus,
    responseHeaders: input.responseHeaders ?? {},
    responseBody: input.responseBody ?? null,
    latencyMs: input.latencyMs,
    createdAt: new Date(),
  };
}