
import {
  createProject,
  type CreateProjectInput,
  type Project,
  type ProjectStatus,
} from "@ordin/domain";

import type { PrismaClient } from "../generated/prisma/client.js";

export interface UpdateProjectInput {
  name?: string;
  description?: string | null;
  slug?: string;
  status?: ProjectStatus;
}

export class ProjectRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(input: CreateProjectInput): Promise<Project> {
    const project = createProject(input);

    const record = await this.prisma.project.create({
      data: {
        id: project.id,
        userId: project.ownerId,
        name: project.name,
        description: project.description,
        slug: project.slug,
        status: project.status,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      },
    });

    return this.toDomain(record);
  }

  async findById(id: string): Promise<Project | null> {
    const record = await this.prisma.project.findUnique({
      where: { id },
    });

    return record ? this.toDomain(record) : null;
  }

  async findBySlug(slug: string): Promise<Project | null> {
    const record = await this.prisma.project.findUnique({
      where: { slug },
    });

    return record ? this.toDomain(record) : null;
  }

  async findManyByUserId(userId: string): Promise<Project[]> {
    const records = await this.prisma.project.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });

    return records.map((record) => this.toDomain(record));
  }

  async update(
    id: string,
    input: UpdateProjectInput,
  ): Promise<Project> {
    const record = await this.prisma.project.update({
      where: { id },
      data: {
        ...input,
        updatedAt: new Date(),
      },
    });

    return this.toDomain(record);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.project.delete({
      where: { id },
    });
  }

  private toDomain(
    record: Awaited<ReturnType<PrismaClient["project"]["findUniqueOrThrow"]>>,
  ): Project {
    return {
      id: record.id,
      ownerId: record.userId,
      name: record.name,
      description: record.description,
      slug: record.slug,
      status: record.status,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
