# ADR-0001: Modular Monolith Architecture

**Status:** Proposed  
**Date:** 2026-12-11  
**Decision Makers:** ORDIN Development Team  
**Category:** Architecture

## 1. Context

ORDIN is an API Simulation Platform designed to create, configure, and execute virtual APIs with stateful behavior.

The platform requires several independent application components:

- Web Dashboard for managing virtual APIs.
- Management API for configuration and administrative operations.
- Simulation Runtime for processing external HTTP requests.
- Shared packages containing domain logic and simulation engines.
- PostgreSQL for persistent storage.

The architecture must support independent application execution while keeping development, testing, and deployment manageable.

Several architectural approaches were considered:

- Traditional monolithic application.
- Modular monolith.
- Microservices architecture.

The project also requires a Monorepo structure and Docker-first development workflow.

## 2. Decision

ORDIN will follow a **Modular Monolith architecture within a Monorepo**.

The repository will contain independently executable applications and reusable internal packages.

The initial applications will be:

1. `apps/web` — Next.js Dashboard.
2. `apps/api` — Fastify Management API.
3. `apps/runtime` — Fastify API Simulation Runtime.

Shared business logic will be organized into packages under `packages/`.

Applications will communicate through explicit interfaces and shared packages where appropriate.

All applications will use a common PostgreSQL database through the shared database package.

Docker Compose will provide the primary local development and infrastructure environment.

The initial system will not be decomposed into independently deployed microservices.

## 3. Alternatives Considered

### 3.1 Traditional Monolithic Application

A single application would contain the Dashboard, Management API, and Runtime.

**Advantages:**

- Simple initial setup.
- Fewer deployment components.
- Straightforward local development.

**Disadvantages:**

- Runtime and management responsibilities become tightly coupled.
- Independent application execution becomes difficult.
- Runtime-specific scaling and deployment are less flexible.
- Domain boundaries are harder to enforce.

**Decision:** Rejected.

### 3.2 Modular Monolith

Multiple applications and internal packages are maintained within one repository.

**Advantages:**

- Clear separation of responsibilities.
- Shared business logic.
- Independent application processes.
- Simpler deployment than microservices.
- Easier testing of individual domain modules.
- Suitable for gradual architectural evolution.

**Disadvantages:**

- Requires dependency discipline.
- Shared packages need explicit public interfaces.
- Database access must be carefully controlled.

**Decision:** Accepted as the preferred architectural approach.

### 3.3 Microservices Architecture

Each major domain would be implemented as an independently deployed service.

**Advantages:**

- Independent deployment.
- Independent scaling.
- Strong service isolation.

**Disadvantages:**

- Additional infrastructure complexity.
- Distributed communication overhead.
- More complicated local development.
- Distributed transaction and consistency challenges.
- Higher operational cost.

**Decision:** Rejected for the initial version.

Microservices may be reconsidered if actual scaling or isolation requirements justify the additional complexity.

## 4. Consequences

### Positive Consequences

- Dashboard and Runtime can operate independently.
- Core simulation logic remains reusable.
- Domain boundaries can be enforced through package dependencies.
- The system remains relatively simple to develop and deploy.
- Docker Compose provides a reproducible environment.
- Future extraction of selected modules into services remains possible.

### Negative Consequences

- Package boundaries require ongoing architectural discipline.
- Applications share the same primary database.
- Shared package changes can affect multiple applications.
- Independent scaling is limited by the initial deployment infrastructure.

## 5. Architectural Constraints

The following rules must be maintained:

1. Each application has its own entry point.
2. Applications must not import internal implementation files from other applications.
3. Shared business logic belongs in internal packages.
4. Domain logic must remain independent of application frameworks.
5. Scenario Engine must not depend on Fastify.
6. Runtime must not depend on Dashboard availability.
7. Database access must use the shared database package.
8. Docker Compose must support the complete local development environment.
9. Circular package dependencies are prohibited.
10. Microservices must not be introduced without an explicit architectural decision.

## 6. Implementation Implications

The repository will use:

- pnpm Workspaces for package management.
- Turborepo for build and task orchestration.
- TypeScript for application and package development.
- Docker for containerization.
- Docker Compose for local infrastructure.
- PostgreSQL as the primary database.
- Prisma as the database ORM.

The initial repository structure will follow the architecture defined in `SYSTEM_ARCHITECTURE.md`.

## 7. Review Conditions

This decision may be revisited if:

- Runtime requires independent horizontal scaling.
- Database workloads require stronger isolation.
- Application boundaries become operationally constrained.
- A domain requires independent deployment.
- The cost of maintaining shared packages exceeds the benefits.

Any architectural change must be documented through a subsequent ADR.

## 8. References

- `docs/product/PRODUCT_VISION.md`
- `docs/product/MVP_SCOPE.md`
- `docs/architecture/DOMAIN_MODEL.md`
- `docs/architecture/SYSTEM_ARCHITECTURE.md`

---

**Final Decision:** ORDIN will begin as a Modular Monolith within a Docker-first Monorepo.
