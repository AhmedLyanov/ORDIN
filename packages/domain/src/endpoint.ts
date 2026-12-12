export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "OPTIONS"
  | "HEAD";

export type EndpointStatus = "ACTIVE" | "DISABLED";

export interface Endpoint {
  id: string;
  projectId: string;
  name: string;
  path: string;
  method: HttpMethod;
  description: string | null;
  status: EndpointStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEndpointInput {
  projectId: string;
  name: string;
  path: string;
  method: HttpMethod;
  description?: string;
}

export function createEndpoint(input: CreateEndpointInput): Endpoint {
  const name = input.name.trim();
  const path = input.path.trim();

  if (!input.projectId.trim()) {
    throw new Error("Endpoint project ID is required");
  }

  if (!name) {
    throw new Error("Endpoint name is required");
  }

  if (!path.startsWith("/")) {
    throw new Error("Endpoint path must start with '/'");
  }

  if (path.includes("?") || path.includes("#")) {
    throw new Error("Endpoint path must not contain query parameters or fragments");
  }

  const now = new Date();

  return {
    id: crypto.randomUUID(),
    projectId: input.projectId,
    name,
    path,
    method: input.method,
    description: input.description?.trim() || null,
    status: "ACTIVE",
    createdAt: now,
    updatedAt: now,
  };
}