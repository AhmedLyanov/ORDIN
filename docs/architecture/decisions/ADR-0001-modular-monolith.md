# ADR-0001: Modular Monolith Architecture

**Status:** Accepted  
**Date:** 2026-12-12  
**Decision Makers:** ORDIN Development Team  
**Category:** Architecture

## 1. Context

ORDIN is an API Simulation Platform designed to create, configure, and execute virtual APIs with stateful behavior.

The platform requires two primary applications:

- Web Dashboard for managing virtual APIs.
- Backend Server for management operations and API simulation execution.

The backend contains two distinct business modules:

- Management Module for configuration and administrative operations.
- Runtime Module for processing external HTTP requests and executing simulation scenarios.

The platform also requires:

- Shared packages containing domain logic and reusable functionality.
- PostgreSQL for persistent storage.
- Docker-first infrastructure.
- A Monorepo structure for application and package management.

The architecture must maintain clear domain boundaries while keeping development, testing, and deployment manageable.

Several architectural approaches were considered:

- Traditional monolithic application.
- Modular monolith.
- Microservices architecture.

The project requires an architecture that supports future evolution without introducing unnecessary distributed-system complexity at the initial stage.

## 2. Decision

ORDIN will follow a **Modular Monolith architecture within a Monorepo**.

The repository will contain independently executable applications and reusable internal packages.

The initial applications will be:

1. `apps/web` — Next.js Dashboard.
2. `apps/server` — Fastify Backend Server.

The Backend Server will contain two logically independent modules:

- `management` — responsible for API configuration and administrative operations.
- `runtime` — responsible for processing external HTTP requests and executing virtual API behavior.

Both modules will operate within the same backend application and share the application lifecycle and infrastructure.

The internal backend structure will follow:

```text
apps/server/
└── src/
    ├── modules/
    │   ├── management/
    │   └── runtime/
    ├── plugins/
    ├── routes/
    └── server.ts
```

Shared business logic and infrastructure capabilities will be organized into packages under `packages/`.

Applications and modules must communicate through explicit interfaces and public package exports where appropriate.

All database access will be provided through the shared `@ordin/database` package.

PostgreSQL will serve as the primary persistent storage.

Docker Compose will provide the local development and infrastructure environment.

The initial system will not be decomposed into independently deployed microservices or separate backend applications.

The Runtime Module must maintain a clear internal boundary so that it can potentially be extracted into an independent application if future operational requirements justify the change.

## 3. Alternatives Considered

### 3.1 Traditional Monolithic Application

A single application would contain the Dashboard, Management API, and Runtime without explicit architectural boundaries.

**Advantages:**

- Simple initial setup.
- Fewer deployment components.
- Straightforward local development.

**Disadvantages:**

- Management and Runtime responsibilities become tightly coupled.
- Business logic boundaries are harder to enforce.
- Runtime-specific behavior can become mixed with management operations.
- Future extraction of independent components becomes more difficult.

**Decision:** Rejected.

### 3.2 Modular Monolith

Multiple applications and logically separated modules are maintained within one repository.

The Web Dashboard and Backend Server operate as separate applications, while Management and Runtime remain separate modules within the Backend Server.

**Advantages:**

- Clear separation of responsibilities.
- Explicit domain boundaries.
- Shared business logic.
- Independent execution of the Web Dashboard and Backend Server.
- Simpler deployment than microservices.
- Easier testing of individual modules.
- Possibility of extracting Runtime into a separate application later.
- Suitable for gradual architectural evolution.

**Disadvantages:**

- Requires dependency discipline.
- Module boundaries must be maintained.
- Shared package changes can affect multiple consumers.
- Runtime and Management initially share the same backend process and deployment lifecycle.

**Decision:** Accepted as the preferred architectural approach.

### 3.3 Microservices Architecture

Each major domain would be implemented as an independently deployed service.

**Advantages:**

- Independent deployment.
- Independent scaling.
- Strong service isolation.
- Separate operational lifecycles.

**Disadvantages:**

- Additional infrastructure complexity.
- Distributed communication overhead.
- More complicated local development.
- Distributed transaction and consistency challenges.
- Higher operational cost.

**Decision:** Rejected for the initial version.

Microservices may be reconsidered if actual scaling, deployment, or isolation requirements justify the additional complexity.

## 4. Consequences

### Positive Consequences

- Web Dashboard and Backend Server operate as separate applications.
- Management and Runtime maintain clear logical boundaries.
- Core simulation logic remains reusable.
- Domain boundaries can be enforced through package dependencies.
- The system remains relatively simple to develop and deploy.
- Docker Compose provides a reproducible environment.
- Runtime can potentially be extracted without redesigning the entire domain.
- Unnecessary distributed-system complexity is avoided during MVP development.

### Negative Consequences

- Backend modules share the same process and deployment lifecycle.
- Module boundaries require ongoing architectural discipline.
- Applications share the same primary database.
- Shared package changes can affect multiple consumers.
- Independent Runtime scaling is not available in the initial deployment model.
- Runtime failures must be handled carefully to avoid affecting Management operations.

## 5. Architectural Constraints

The following rules must be maintained:

1. Each application has its own entry point.
2. The initial system contains only `apps/web` and `apps/server`.
3. Management and Runtime must remain separate modules within `apps/server`.
4. Backend modules must not import internal implementation files from one another.
5. Shared business logic belongs in internal packages.
6. Domain logic must remain independent of application frameworks.
7. Scenario execution logic must not depend on Fastify-specific implementations.
8. Runtime request processing must not depend on Dashboard availability.
9. Database access must use the shared `@ordin/database` package.
10. Applications and packages must expose explicit public interfaces.
11. Docker Compose must support the local development environment.
12. Circular package dependencies are prohibited.
13. Additional packages must be introduced only when they have a clear responsibility and meaningful dependency boundary.
14. Separate backend applications and microservices must not be introduced without an explicit architectural decision.

## 6. Implementation Implications

The repository will use:

- Bun Workspaces for package management.
- Turborepo for build and task orchestration.
- TypeScript for application and package development.
- Node.js as the application runtime.
- Docker for containerization.
- Docker Compose for local infrastructure.
- PostgreSQL as the primary database.
- Prisma as the database ORM.
- Fastify as the backend HTTP framework.
- Next.js for the Web Dashboard.

The initial repository structure will follow the architecture defined in `SYSTEM_ARCHITECTURE.md`.

The Backend Server will expose separate HTTP route groups for management operations and external runtime requests.

The Runtime Module must remain internally isolated from Management implementation details.

Future extraction of Runtime must not require rewriting core domain logic or scenario execution rules.

## 7. Review Conditions

This decision may be revisited if:

- Runtime requires independent horizontal scaling.
- Runtime workloads interfere with Management operations.
- Runtime requires a separate deployment lifecycle.
- Database workloads require stronger isolation.
- Application boundaries become operationally constrained.
- The cost of maintaining the modular backend exceeds the benefits.
- A domain requires independent deployment.

Any architectural change must be documented through a subsequent ADR.

## 8. References

- `docs/product/PRODUCT_VISION.md`
- `docs/product/MVP_SCOPE.md`
- `docs/architecture/DOMAIN_MODEL.md`
- `docs/architecture/SYSTEM_ARCHITECTURE.md`

---

**Final Decision:** ORDIN will begin as a Modular Monolith within a Bun-based, Docker-first Monorepo, consisting of a Next.js Web Dashboard and a Fastify Backend Server with separate Management and Runtime modules.