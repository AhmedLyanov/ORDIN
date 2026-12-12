export type ProjectStatus = "ACTIVE" | "ARCHIVED";

export interface Project {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  slug: string;
  status: ProjectStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProjectInput {
  ownerId: string;
  name: string;
  description?: string;
  slug: string;
}

export function createProject(input: CreateProjectInput): Project {
  const name = input.name.trim();
  const slug = input.slug.trim().toLowerCase();

  if (!input.ownerId.trim()) {
    throw new Error("Project owner ID is required");
  }

  if (!name) {
    throw new Error("Project name is required");
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Project slug must contain only lowercase letters, numbers and hyphens");
  }

  const now = new Date();

  return {
    id: crypto.randomUUID(),
    ownerId: input.ownerId,
    name,
    description: input.description?.trim() || null,
    slug,
    status: "ACTIVE",
    createdAt: now,
    updatedAt: now,
  };
}