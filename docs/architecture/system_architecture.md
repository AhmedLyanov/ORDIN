# ORDIN — System Architecture

**Product:** ORDIN  
**Category:** API Simulation Platform  
**Document:** System Architecture  
**Status:** Proposed  
**Version:** 1.1

## 1. Purpose

This document describes the system architecture of ORDIN, including application boundaries, internal modules, shared packages, infrastructure, communication patterns, and runtime execution flow.

The architecture is designed around a Monorepo and Docker-first development workflow.

The primary objectives are:

- Maintain clear boundaries between applications and business domains.
- Separate API management from runtime execution.
- Reuse shared business logic without duplicating implementations.
- Support independent development and testing of application modules.
- Keep the system extensible without introducing unnecessary distributed-system complexity.
- Provide a reliable foundation for stateful API simulation.

## 2. Architectural Style

ORDIN follows a **Modular Monolith architecture within a Monorepo**.

The repository contains independently executable applications and reusable internal packages.

The initial system consists of two applications:

- Web Dashboard.
- Backend Server.

The Backend Server contains two logically independent modules:

- Management Module.
- Runtime Module.

Each application has its own entry point and configuration.

Backend modules have clearly defined responsibilities and must communicate through explicit interfaces.

The initial architecture does not require microservices, message brokers, or distributed service discovery.

### Architectural Principles

**Modularity**

Each application and module owns a clearly defined responsibility.

**Separation of Concerns**

HTTP handling, business rules, persistence, scenario execution, and response generation must remain separate.

**Runtime Independence**

The Runtime Module must operate independently of Dashboard availability and must not depend on active management operations.

**Shared Domain Logic**

Core business rules should be implemented once and reused through internal packages.

**Docker-First**

The development environment must be reproducible using Docker Compose.

**Explicit Dependencies**

Packages and modules must depend on public interfaces rather than internal implementation details.

**Progressive Architecture**

Additional packages, services, and infrastructure components should be introduced only when actual requirements justify them.

## 3. High-Level System Architecture

ORDIN consists of two main applications:

1. Web Dashboard.
2. Backend Server.

The Backend Server contains:

1. Management Module.
2. Runtime Module.

Supporting infrastructure includes PostgreSQL and Docker Compose.

Future production deployments may introduce Nginx as a reverse proxy.

### High-Level Architecture

```mermaid
flowchart TB
    Developer[Developer]
    External[External Application]

    subgraph Applications
        Web[Next.js Dashboard]

        subgraph Server[Fastify Backend Server]
            Management[Management Module]
            Runtime[Runtime Module]
        end
    end

    subgraph Packages
        Domain[Domain]
        Database[Database]
        Shared[Shared]
    end

    DB[(PostgreSQL)]

    Developer --> Web
    Web --> Management

    External --> Runtime

    Management --> Domain
    Management --> Database
    Management --> Shared

    Runtime --> Domain
    Runtime --> Database
    Runtime --> Shared

    Database --> DB
```

The Dashboard communicates with the Management Module through HTTP.

External applications communicate directly with the Runtime Module through HTTP.

Both backend modules use the shared database package to access PostgreSQL.

The Management Module defines virtual API configurations.

The Runtime Module executes those configurations when external applications send requests.

## 4. Application Architecture

### 4.1 Web Dashboard

**Location:** `apps/web`

**Technology:**

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- TanStack Query
- Zustand

**Responsibilities:**

The Web Dashboard provides the user-facing interface for managing virtual APIs.

Core capabilities:

- User authentication interface.
- Project management.
- Endpoint management.
- Scenario configuration.
- Visual Scenario Editor.
- JSON response editing.
- Chaos configuration.
- Request Inspector.
- Runtime activity monitoring.

The Dashboard communicates with the Management Module through HTTP.

It must not access the database directly.

It must not execute scenario transitions itself.

All business operations are performed through the backend.

The Visual Scenario Editor is a frontend interface for configuring scenario behavior. Scenario execution remains the responsibility of the backend Runtime Module.

### 4.2 Backend Server

**Location:** `apps/server`

**Technology:**

- Fastify
- TypeScript
- Zod
- Prisma

**Responsibilities:**

The Backend Server hosts the Management and Runtime modules.

It provides the application entry point, shared infrastructure integrations, HTTP server lifecycle, and module registration.

The initial backend structure:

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

The Backend Server must maintain clear boundaries between Management and Runtime responsibilities.

Both modules operate within the same process but expose separate HTTP route groups and internal interfaces.

### 4.3 Management Module

**Location:** `apps/server/src/modules/management`

**Responsibilities:**

The Management Module handles configuration and administrative operations.

Core capabilities:

- Authentication and authorization.
- Project management.
- Endpoint management.
- Scenario management.
- Scenario Step management.
- Chaos configuration management.
- Runtime configuration management.
- Request history retrieval.

The Management Module validates incoming requests, applies authorization rules, invokes domain operations, and persists configuration changes.

It must not contain the HTTP simulation execution pipeline.

It is the primary backend interface used by the Web Dashboard.

### 4.4 Runtime Module

**Location:** `apps/server/src/modules/runtime`

**Responsibilities:**

The Runtime Module handles incoming requests from external applications and generates simulated HTTP responses.

It is the execution environment for virtual APIs.

Core capabilities:

- Resolve project runtime identifiers.
- Match incoming HTTP requests against configured endpoints.
- Load endpoint configurations.
- Resolve simulation sessions.
- Select scenarios.
- Execute scenario steps.
- Maintain scenario execution state.
- Generate HTTP responses.
- Apply chaos configurations.
- Record request executions.
- Handle runtime errors.

The Runtime Module must operate independently of the Dashboard.

A developer should be able to use a configured virtual API without opening the management interface.

Runtime processing must not depend on the availability of the Management Module's HTTP routes.

## 5. Monorepo Structure

The repository uses Bun Workspaces for package management and Turborepo for task orchestration.

Current and planned structure:

```text
ORDIN/
│
├── apps/
│   ├── web/
│   │   ├── src/
│   │   ├── public/
│   │   └── package.json
│   │
│   └── server/
│       ├── src/
│       │   ├── modules/
│       │   │   ├── management/
│       │   │   └── runtime/
│       │   ├── plugins/
│       │   ├── routes/
│       │   └── server.ts
│       └── package.json
│
├── packages/
│   ├── domain/
│   │   ├── src/
│   │   └── package.json
│   │
│   ├── database/
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── src/
│   │   └── package.json
│   │
│   └── shared/
│       ├── src/
│       └── package.json
│
├── infrastructure/
│   └── docker/
│       └── compose.yaml
│
├── docs/
│   ├── product/
│   ├── architecture/
│   │   └── decisions/
│   └── planning/
│
├── package.json
├── bun.lock
├── turbo.json
├── tsconfig.base.json
├── eslint.config.js
├── .prettierrc.json
├── .env.example
└── .gitignore
```

This structure represents the current architectural direction.

Additional packages should be introduced only when they have a clear responsibility and meaningful dependency boundary.

The following capabilities may become separate packages later:

- Request Matcher.
- Scenario Engine.
- Response Engine.

They are not required as separate packages during the initial infrastructure setup.

## 6. Internal Package Responsibilities

### 6.1 @ordin/domain

Contains framework-independent domain definitions and business rules.

Responsibilities:

- Domain entities and types.
- Domain enums.
- Business invariants.
- Domain validation.
- Domain-specific errors.
- Interfaces for domain operations.

The package must not depend on Fastify, Next.js, Prisma, or infrastructure-specific implementations.

### 6.2 @ordin/database

Provides database access and persistence infrastructure.

Responsibilities:

- Prisma schema.
- Database migrations.
- Prisma Client initialization.
- Repository implementations.
- Transaction utilities.
- Database lifecycle management.

Database access should be exposed through explicit interfaces or repository implementations.

Backend modules must use the shared database package rather than independently initializing Prisma clients.

### 6.3 @ordin/shared

Contains reusable infrastructure-independent utilities and shared contracts.

Examples:

- Common utility types.
- Shared constants.
- API error contracts.
- Pagination types.
- Common identifiers.

This package must not become a dumping ground for unrelated functionality.

## 7. Dependency Boundaries

Dependencies must follow a controlled direction.

```mermaid
flowchart TD
    Web[apps/web]
    Server[apps/server]

    Management[Management Module]
    Runtime[Runtime Module]

    Domain[packages/domain]
    Database[packages/database]
    Shared[packages/shared]

    Web --> Management

    Server --> Management
    Server --> Runtime

    Management --> Domain
    Management --> Database
    Management --> Shared

    Runtime --> Domain
    Runtime --> Database
    Runtime --> Shared

    Database --> Domain
```

Rules:

1. Domain must not depend on application or infrastructure packages.
2. Runtime must not depend on Management implementation details.
3. Management must not execute Runtime scenario transitions directly.
4. Domain logic must remain independent of Fastify.
5. Database access must be provided through the shared database package.
6. Web Dashboard must not import backend database implementations.
7. Applications and modules must use public interfaces.
8. Circular package dependencies are prohibited.
9. Future engines must remain independent of HTTP server implementations.

Package boundaries should be enforced through TypeScript project conventions, linting, and dependency checks.

## 8. Runtime Request Lifecycle

The Runtime processes external HTTP requests through a defined pipeline.

```mermaid
flowchart TD
    A[Incoming HTTP Request]
    B[Resolve Project]
    C[Validate Runtime Access]
    D[Normalize Request]
    E[Match Endpoint]
    F[Resolve Scenario]
    G[Resolve Simulation Session]
    H[Resolve Scenario Execution]
    I[Execute Scenario Step]
    J[Generate Response]
    K[Apply Chaos Configuration]
    L[Persist Execution Record]
    M[Return HTTP Response]

    A --> B --> C --> D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
    L --> M
```

### Pipeline Stages

**1. Project Resolution**

Resolve the project using its runtime identifier.

**2. Runtime Access Validation**

Validate that the project is active and that the request satisfies runtime access policies.

**3. Request Normalization**

Normalize the method, path, query parameters, and relevant headers.

**4. Endpoint Matching**

Find the endpoint configuration that matches the incoming HTTP method and path.

**5. Scenario Resolution**

Determine which Scenario should handle the incoming request.

An Endpoint can contain multiple Scenarios.

The scenario selection mechanism must be defined by the runtime configuration and request matching rules.

**6. Session Resolution**

Resolve the Simulation Session associated with the incoming request.

The session identifies an isolated simulation context.

**7. Scenario Execution Resolution**

Retrieve or initialize the Scenario Execution associated with the selected Scenario and Simulation Session.

**8. Scenario Execution**

Determine the current Scenario Step and perform the appropriate state transition.

For the initial MVP, Scenario Steps are executed sequentially.

State transitions must be concurrency-safe.

**9. Response Generation**

Generate the response body, headers, and status code using the selected Scenario Step.

**10. Chaos Simulation**

Apply configured delays or simulated failures.

**11. Execution Recording**

Record the incoming request and resulting response metadata.

**12. HTTP Response**

Return the generated response to the external application.

Error paths must be defined for unmatched endpoints, invalid configurations, ambiguous scenario selection, expired sessions, and internal execution failures.

## 9. Database Architecture

**Database:** PostgreSQL

**ORM:** Prisma

PostgreSQL is the primary persistence layer for both management configuration and runtime execution data.

Initial logical separation:

### Configuration Data

- Users
- Projects
- Endpoints
- Scenarios
- ScenarioSteps
- ChaosConfigurations

### Runtime Data

- SimulationSessions
- ScenarioExecutions
- RequestExecutions

Configuration and runtime data may initially share the same PostgreSQL database while remaining separated through domain boundaries and access interfaces.

### Transaction Requirements

Scenario transitions require database transactions.

The initial implementation should use transaction-safe concurrency control, such as row-level locking or an equivalent strategy.

A transaction must ensure that:

- The current session state is read consistently.
- The selected step is reserved exactly once.
- The state transition is committed atomically.
- Concurrent requests cannot corrupt the execution sequence.
- Independent Simulation Sessions cannot affect each other's state.

### Database Connection Management

The shared database package must provide controlled Prisma Client initialization and predictable connection handling.

Applications and modules must not create unnecessary independent Prisma Client instances.

## 10. Infrastructure Architecture

ORDIN uses Docker Compose to manage its infrastructure.

### Initial Infrastructure

| Service | Responsibility |
|---|---|
| postgres | Primary relational database |

### Planned Application Services

| Service | Responsibility |
|---|---|
| web | Next.js Dashboard |
| server | Fastify Backend Server |

Nginx may be introduced as a reverse proxy when preparing the complete production deployment.

Redis is intentionally excluded from the initial infrastructure.

It may be introduced when a concrete requirement emerges, such as distributed runtime coordination, caching, or asynchronous event delivery.

### Development Environment

The development environment should support:

- Starting infrastructure through Docker Compose.
- Running applications independently when necessary.
- Persistent PostgreSQL storage.
- Environment-based configuration.
- Health checks.
- Application logs.
- Hot reload where supported.

### Production Environment

Production deployment should use:

- Production-optimized application builds.
- Explicit environment configuration.
- Persistent database storage.
- Database migration execution.
- Health checks.
- Restart policies.
- Controlled logging.
- Reverse proxy when required.

The production environment must not depend on development-only volume mounts or development servers.

## 11. Reverse Proxy Architecture

Nginx is a planned reverse proxy for production deployment.

The proposed public routing structure is:

| Route | Destination |
|---|---|
| `/` | Web Dashboard |
| `/api/*` | Management Module |
| `/{projectSlug}/v1/*` | Runtime Module |

Example virtual API:

```http
POST https://ordin.dev/storewin/v1/orders
```

The Runtime Module resolves the project using its unique runtime identifier and matches the remaining request path against the project's configured endpoints.

The exact routing implementation must preserve:

- Original HTTP method.
- Request path.
- Query parameters.
- Relevant request headers.
- Request body.

The production configuration must handle HTTPS, request size limits, proxy timeouts, forwarded headers, and appropriate rate limiting.

The Runtime must not trust forwarded client IP headers unless they are supplied by a trusted proxy.

Nginx is not required for the initial local development setup.

## 12. API Communication

### Dashboard to Management Module

Communication method: HTTP / JSON.

Responsibilities:

- Authentication.
- Project operations.
- Endpoint configuration.
- Scenario configuration.
- Chaos configuration.
- Request history retrieval.

### External Application to Runtime Module

Communication method: HTTP.

Responsibilities:

- Execute virtual API requests.
- Identify the target project.
- Pass simulation session identifiers.
- Receive simulated HTTP responses.

### Runtime Module to PostgreSQL

Communication method: Prisma / PostgreSQL.

Responsibilities:

- Load API configuration.
- Resolve simulation sessions.
- Retrieve scenario execution state.
- Commit scenario transitions.
- Persist execution records.

### Real-Time Inspector Updates

The Request Inspector should support near-real-time updates.

The initial implementation may use WebSocket or Server-Sent Events.

The final transport choice should be made after evaluating event delivery and reconnection requirements.

The runtime execution pipeline must not depend on an active Dashboard connection.

## 13. Authentication and Security Boundaries

The Management Module requires authenticated access for user-owned resources.

The Runtime Module is publicly reachable by design, but public reachability must not imply unrestricted administrative access.

Security requirements:

- Authenticate management operations.
- Authorize access to every user-owned project.
- Validate all external input.
- Protect runtime endpoints against abuse.
- Apply rate limiting.
- Limit request body sizes.
- Prevent arbitrary code execution.
- Redact sensitive request headers before logging.
- Keep credentials outside the Git repository.
- Restrict database access to trusted application components.

Runtime session identifiers are not authentication credentials and must not be treated as proof of user identity.

## 14. Error Handling and Observability

The Backend Server should provide:

- Structured logs.
- Consistent error formats.
- Health endpoints.
- Readiness checks.
- Request correlation identifiers.

The Runtime Module should additionally record:

- Project identifier.
- Endpoint identifier when matched.
- Simulation session identifier when available.
- Scenario identifier when selected.
- Scenario execution identifier.
- Selected scenario step.
- Execution duration.
- Response status.
- Failure information.

A runtime failure must not silently corrupt scenario state.

Health endpoints should distinguish application liveness from database readiness.

## 15. Testing Strategy

### Unit Tests

Focus on isolated business logic:

- Domain invariants.
- Endpoint matching.
- Scenario selection.
- Scenario execution.
- Response generation.
- Template resolution.
- Chaos configuration.

### Integration Tests

Validate interactions with PostgreSQL:

- Repository operations.
- Project and endpoint persistence.
- Scenario configuration.
- Session creation.
- Scenario execution state.
- Database transactions.
- Concurrent execution.

### Runtime Tests

Validate the complete HTTP execution pipeline:

- Project resolution.
- Endpoint matching.
- Scenario selection.
- Dynamic response generation.
- Stateful scenario execution.
- Independent Simulation Sessions.
- Chaos simulation.
- Error handling.
- Request logging.

### End-to-End Tests

Validate the complete user workflow:

1. Create a Project.
2. Create an Endpoint.
3. Create one or more Scenarios.
4. Configure Scenario Steps.
5. Start using the virtual API.
6. Send HTTP requests.
7. Verify generated responses.
8. Inspect request history.

Concurrency tests must verify that parallel requests do not cause duplicate or invalid scenario transitions.

## 16. Build and Development Tooling

**Package Manager:** Bun

**Workspace Management:** Bun Workspaces

**Monorepo Orchestration:** Turborepo

**Language:** TypeScript

**Application Runtime:** Node.js

**Frontend:** Next.js

**Backend:** Fastify

**Database:** PostgreSQL

**ORM:** Prisma

**Containerization:** Docker

**Local Orchestration:** Docker Compose

Development commands should be standardized.

Proposed root scripts:

```json
{
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "typecheck": "turbo run typecheck",
    "lint": "turbo run lint",
    "test": "turbo run test",
    "docker:up": "docker compose --env-file .env -f infrastructure/docker/compose.yaml up -d",
    "docker:down": "docker compose --env-file .env -f infrastructure/docker/compose.yaml down"
  }
}
```

The exact commands should be aligned with the package scripts as implementation progresses.

## 17. Deployment Model

The initial deployment model consists of one ORDIN environment with separate Web Dashboard and Backend Server application processes and one PostgreSQL instance.

```mermaid
flowchart TB
    Internet[Internet]

    subgraph ORDIN
        Web[Next.js Web]
        Server[Fastify Backend Server]

        Management[Management Module]
        Runtime[Runtime Module]

        DB[(PostgreSQL)]

        Server --> Management
        Server --> Runtime

        Management --> DB
        Runtime --> DB
    end

    Internet --> Web
    Internet --> Server
```

This architecture provides application-level separation while retaining a simple operational model.

The Management and Runtime modules share the Backend Server process in the initial deployment.

Independent Runtime deployment and horizontal scaling may be introduced later, provided scenario transitions remain safe across multiple runtime instances.

## 18. Future Architectural Extensions

The following capabilities are not required for the initial version:

- Separate Runtime application.
- Redis for distributed coordination and caching.
- Background job processing.
- Event-driven request inspection.
- Scenario versioning.
- Advanced graph-based scenario execution.
- Advanced conditional transitions.
- Horizontal Runtime scaling.
- Multi-region deployment.
- OpenAPI import.
- Custom response scripting.
- Advanced observability infrastructure.
- Team-based access control.

Any new infrastructure component must solve a demonstrated architectural requirement.

## 19. Architecture Decision Summary

| Decision | Selected Approach |
|---|---|
| Architectural style | Modular Monolith |
| Repository structure | Monorepo |
| Package manager | Bun |
| Workspace management | Bun Workspaces |
| Build orchestration | Turborepo |
| Frontend | Next.js |
| Backend | Fastify |
| Backend applications | Single Server |
| Backend modules | Management and Runtime |
| Database | PostgreSQL |
| ORM | Prisma |
| Validation | Zod |
| Infrastructure | Docker Compose |
| Reverse proxy | Nginx (planned) |
| Cache / coordination | No Redis initially |
| Communication | HTTP / JSON |
| Internal architecture | Domain-oriented modules and packages |

## 20. Architectural Goal

ORDIN should provide a modular, reproducible, and reliable API simulation environment.

The architecture must allow developers to create virtual API projects, configure endpoints, define multiple scenarios, simulate realistic backend behavior, and inspect runtime execution without implementing a real backend.

The Runtime must support isolated simulation sessions and predictable scenario execution.

The system should evolve through explicit architectural decisions rather than introducing unnecessary infrastructure complexity.

**Build a modular system with a reliable simulation runtime, not a distributed system for the sake of having one.**