# ORDIN — System Architecture

**Product:** ORDIN  
**Category:** API Simulation Platform  
**Document:** System Architecture  
**Status:** Proposed  
**Version:** 1.0

## 1. Purpose

This document describes the system architecture of ORDIN, including application boundaries, internal packages, infrastructure, communication patterns, and runtime execution flow.

The architecture is designed around a Monorepo and Docker-first development workflow.

The primary objectives are:

- Maintain clear boundaries between applications and business domains.
- Keep the API simulation runtime independent from the management dashboard.
- Reuse shared business logic without duplicating implementations.
- Support isolated development, testing, and deployment.
- Keep the system extensible without introducing unnecessary distributed-system complexity.

## 2. Architectural Style

ORDIN follows a **Modular Monolith architecture within a Monorepo**.

The repository contains multiple independently executable applications and shared internal packages.

Each application has its own entry point, configuration, and execution lifecycle.

Business logic is organized into domain-oriented packages with explicit public interfaces.

The initial architecture does not require microservices, message brokers, or distributed service discovery.

### Architectural Principles

**Modularity**

Each module owns a clearly defined responsibility.

**Separation of Concerns**

HTTP handling, business rules, persistence, and response generation must remain separate.

**Runtime Independence**

The API Simulation Runtime must operate independently of the Dashboard and Management API.

**Shared Domain Logic**

Core business rules should be implemented once and reused through internal packages.

**Docker-First**

The complete development environment must be reproducible using Docker Compose.

**Explicit Dependencies**

Packages must depend on public interfaces rather than internal implementation details.

## 3. High-Level System Architecture

ORDIN consists of three main applications:

1. Web Dashboard
2. Management API
3. API Simulation Runtime

Supporting infrastructure includes PostgreSQL, Nginx, and shared internal packages.

```mermaid
flowchart TB
    Client[Developer / External Application]

    subgraph Infrastructure
        Proxy[Nginx Reverse Proxy]
        DB[(PostgreSQL)]
    end

    subgraph Applications
        Web[Next.js Dashboard]
        API[Fastify Management API]
        Runtime[Fastify Simulation Runtime]
    end

    subgraph SharedPackages
        Domain[Domain]
        Database[Database]
        Matcher[Request Matcher]
        Scenario[Scenario Engine]
        Response[Response Engine]
        Shared[Shared Types and Utilities]
    end

    Client --> Proxy

    Proxy --> Web
    Proxy --> API
    Proxy --> Runtime

    Web --> API
    API --> DB
    Runtime --> DB

    API --> Domain
    API --> Database

    Runtime --> Domain
    Runtime --> Database
    Runtime --> Matcher
    Runtime --> Scenario
    Runtime --> Response

    Matcher --> Domain
    Scenario --> Domain
    Response --> Domain
```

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
- JSON response editing.
- Chaos configuration.
- Request Inspector.
- Runtime activity monitoring.

The Dashboard communicates with the Management API through HTTP.

It must not access the database directly.

It must not execute scenario transitions itself.

All business operations are performed through the backend.

### 4.2 Management API

**Location:** `apps/api`

**Technology:**

- Fastify
- TypeScript
- Zod
- Prisma

**Responsibilities:**

The Management API handles configuration and administrative operations.

Core capabilities:

- Authentication and authorization.
- Project CRUD operations.
- Endpoint CRUD operations.
- Scenario management.
- Scenario step management.
- Chaos configuration management.
- Runtime configuration management.
- Request history retrieval.

The Management API owns the application-facing management interface.

It validates incoming requests, applies authorization rules, invokes domain operations, and persists configuration changes.

It must not contain the HTTP simulation execution pipeline.

### 4.3 API Simulation Runtime

**Location:** `apps/runtime`

**Technology:**

- Fastify
- TypeScript
- Prisma
- Zod

**Responsibilities:**

The Runtime handles incoming requests from external applications and generates simulated HTTP responses.

It is the execution environment for virtual APIs.

Core capabilities:

- Resolve project runtime identifiers.
- Match incoming HTTP requests.
- Load endpoint configurations.
- Resolve simulation sessions.
- Execute scenario transitions.
- Generate HTTP responses.
- Apply chaos configurations.
- Record request executions.
- Handle runtime errors.

The Runtime must operate independently of the Dashboard.

A developer should be able to use a configured virtual API without opening the management interface.

## 5. Monorepo Structure

The repository uses pnpm workspaces for package management and Turborepo for task orchestration.

Proposed structure:

```text
ordin/
│
├── apps/
│   ├── web/
│   │   ├── src/
│   │   ├── public/
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   ├── api/
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   ├── plugins/
│   │   │   ├── routes/
│   │   │   └── server.ts
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   └── runtime/
│       ├── src/
│       │   ├── modules/
│       │   ├── pipeline/
│       │   ├── plugins/
│       │   └── server.ts
│       ├── Dockerfile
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
│   ├── request-matcher/
│   │   ├── src/
│   │   └── package.json
│   │
│   ├── scenario-engine/
│   │   ├── src/
│   │   └── package.json
│   │
│   ├── response-engine/
│   │   ├── src/
│   │   └── package.json
│   │
│   ├── shared/
│   │   ├── src/
│   │   └── package.json
│   │
│   └── config/
│       ├── eslint/
│       ├── typescript/
│       └── package.json
│
├── infrastructure/
│   ├── docker/
│   └── nginx/
│       └── nginx.conf
│
├── docs/
│   ├── product/
│   ├── architecture/
│   │   └── decisions/
│   └── engineering/
│
├── docker-compose.yml
├── docker-compose.prod.yml
├── pnpm-workspace.yaml
├── turbo.json
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

This structure represents the intended architecture. Additional packages should be introduced only when they have a clear responsibility and meaningful dependency boundary.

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

Applications should not independently initialize Prisma clients.

### 6.3 @ordin/request-matcher

Responsible for matching incoming HTTP requests against configured endpoint definitions.

Responsibilities:

- HTTP method matching.
- Path normalization.
- Static and parameterized route matching.
- Query parameter matching.
- Header matching.
- Deterministic route precedence.
- Ambiguous route detection.

The matcher must be independent of Fastify route registration.

ORDIN needs to match virtual routes dynamically at runtime, not register every user-defined endpoint as a permanent Fastify route.

### 6.4 @ordin/scenario-engine

Responsible for stateful scenario execution.

Responsibilities:

- Resolve the current scenario step.
- Reserve execution transitions.
- Advance scenario state.
- Handle completion behavior.
- Reset simulation sessions.
- Enforce execution invariants.
- Coordinate concurrency-safe state transitions.

The engine should expose a defined execution interface rather than exposing internal persistence operations.

### 6.5 @ordin/response-engine

Responsible for constructing simulated HTTP responses.

Responsibilities:

- Resolve response templates.
- Substitute supported request variables.
- Generate response bodies.
- Configure status codes.
- Configure response headers.
- Validate response configuration.

Arbitrary code execution is not supported in the initial version.

### 6.6 @ordin/shared

Contains reusable infrastructure-independent utilities and shared contracts.

Examples:

- Common utility types.
- Shared constants.
- API error contracts.
- Pagination types.
- Common identifiers.

This package must not become a dumping ground for unrelated functionality.

### 6.7 @ordin/config

Contains shared development and tooling configurations.

Examples:

- TypeScript configurations.
- ESLint configurations.
- Formatting conventions.
- Shared build configuration.

## 7. Dependency Boundaries

Dependencies must follow a controlled direction.

```mermaid
flowchart TD
    Web[apps/web]
    API[apps/api]
    Runtime[apps/runtime]

    Domain[packages/domain]
    Database[packages/database]
    Matcher[packages/request-matcher]
    Scenario[packages/scenario-engine]
    Response[packages/response-engine]
    Shared[packages/shared]

    Web --> Shared

    API --> Domain
    API --> Database
    API --> Shared

    Runtime --> Domain
    Runtime --> Database
    Runtime --> Matcher
    Runtime --> Scenario
    Runtime --> Response
    Runtime --> Shared

    Matcher --> Domain
    Scenario --> Domain
    Response --> Domain

    Database --> Domain
```

Rules:

1. Domain must not depend on application or infrastructure packages.
2. Scenario Engine must not depend on Fastify.
3. Request Matcher must not depend on the Runtime application.
4. Response Engine must not depend on HTTP server implementations.
5. Web Dashboard must not import backend database implementations.
6. Applications must use package public exports.
7. Circular package dependencies are prohibited.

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
    F[Resolve Simulation Session]
    G[Execute Scenario]
    H[Generate Response]
    I[Apply Chaos Configuration]
    J[Persist Execution Record]
    K[Return HTTP Response]

    A --> B --> C --> D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
```

### Pipeline Stages

**1. Project Resolution**

Resolve the project using its runtime identifier.

**2. Runtime Access Validation**

Validate that the project is active and that the request satisfies runtime access policies.

**3. Request Normalization**

Normalize the method, path, query parameters, and relevant headers.

**4. Endpoint Matching**

Find the endpoint configuration that matches the incoming request.

**5. Session Resolution**

Resolve or create the appropriate SimulationSession.

**6. Scenario Execution**

Determine the response step and perform the state transition atomically.

**7. Response Generation**

Generate the response body, headers, and status code.

**8. Chaos Simulation**

Apply configured delays or simulated failures.

**9. Execution Recording**

Record the request and its resulting response metadata.

**10. HTTP Response**

Return the generated response to the external client.

Error paths must be defined for unmatched endpoints, invalid configurations, expired sessions, and internal execution failures.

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
- RequestExecutions

Configuration and runtime data may initially share the same PostgreSQL database while remaining separated through domain boundaries and access interfaces.

### Transaction Requirements

Scenario transitions require database transactions.

The initial implementation should use transaction-safe row-level locking or an equivalent concurrency-control mechanism.

A transaction must ensure that:

- The current session state is read consistently.
- The selected step is reserved exactly once.
- The state transition is committed atomically.
- Concurrent requests cannot corrupt the execution sequence.

### Database Connection Management

Each application should use a controlled database client lifecycle.

The shared database package must prevent unnecessary Prisma Client instances and provide predictable connection handling.

## 10. Infrastructure Architecture

ORDIN uses Docker Compose to manage the development environment.

Initial services:

| Service  | Responsibility     |
| -------- | ------------------ |
| nginx    | Reverse proxy      |
| web      | Next.js Dashboard  |
| api      | Management API     |
| runtime  | Simulation Runtime |
| postgres | Primary database   |

Redis is intentionally excluded from the initial infrastructure.

It may be introduced when a concrete requirement emerges, such as distributed runtime coordination, caching, or asynchronous event delivery.

### Development Environment

The development environment should support:

- Starting the complete platform with one command.
- Running applications independently when necessary.
- Persistent PostgreSQL storage.
- Environment-based configuration.
- Health checks.
- Application logs.
- Hot reload where supported.

### Production Environment

Production deployment should use:

- Separate application containers.
- Production-optimized builds.
- Explicit environment configuration.
- Persistent database storage.
- Database migration execution.
- Health checks.
- Restart policies.
- Controlled logging.
- Nginx reverse proxy.

The production environment must not depend on development-only volume mounts or development servers.

## 11. Reverse Proxy Architecture

Nginx acts as the external entry point for ORDIN.

Proposed routing:

| Route    | Destination            |
| -------- | ---------------------- |
| `/`      | Web Dashboard          |
| `/api/*` | Management API         |
| `/v1/*`  | API Simulation Runtime |

Example:

```nginx
server {
    listen 80;

    location / {
        proxy_pass http://web:3000;
    }

    location /api/ {
        proxy_pass http://api:4000;
    }

    location /v1/ {
        proxy_pass http://runtime:5000;
    }
}
```

The production configuration must also handle HTTPS, request size limits, proxy timeouts, forwarded headers, and appropriate rate limiting.

Runtime requests must preserve the original HTTP method, path, query string, and relevant headers.

The runtime must not trust forwarded client IP headers unless they are supplied by a trusted proxy.

## 12. API Communication

### Dashboard to Management API

Communication method: HTTP / JSON.

Responsibilities:

- Authentication.
- Project operations.
- Endpoint configuration.
- Scenario configuration.
- Request history retrieval.

### External Application to Runtime

Communication method: HTTP.

Responsibilities:

- Execute virtual API requests.
- Pass simulation session identifiers.
- Receive simulated responses.

### Runtime to PostgreSQL

Communication method: Prisma / PostgreSQL.

Responsibilities:

- Load API configuration.
- Resolve simulation sessions.
- Commit scenario transitions.
- Persist execution records.

### Real-Time Inspector Updates

The Request Inspector should support near-real-time updates.

The initial implementation may use WebSocket or Server-Sent Events.

The final transport choice should be made after evaluating the event delivery and reconnection requirements.

The runtime execution pipeline must not depend on an active Dashboard connection.

## 13. Authentication and Security Boundaries

The Management API requires authenticated access for user-owned resources.

The Runtime is publicly reachable by design, but public reachability must not imply unrestricted administrative access.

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
- Restrict database access to trusted application containers.

Runtime session identifiers are not authentication credentials and must not be treated as proof of user identity.

## 14. Error Handling and Observability

Each application should provide:

- Structured logs.
- Consistent error formats.
- Health endpoints.
- Readiness checks.
- Request correlation identifiers.

The Runtime should additionally record:

- Project identifier.
- Endpoint identifier when matched.
- Simulation session identifier when available.
- Selected scenario step.
- Execution duration.
- Response status.
- Failure information.

A runtime failure must not silently corrupt scenario state.

Health endpoints should distinguish application liveness from database readiness.

## 15. Testing Strategy

### Unit Tests

Focus on isolated business logic:

- Request Matcher.
- Scenario Engine.
- Response Engine.
- Domain invariants.
- Template resolution.

### Integration Tests

Validate interactions with PostgreSQL:

- Repository operations.
- Session creation.
- Scenario transitions.
- Database transactions.
- Concurrent execution.

### Runtime Tests

Validate the complete HTTP execution pipeline:

- Endpoint resolution.
- Dynamic response generation.
- Stateful scenario execution.
- Chaos simulation.
- Error handling.
- Request logging.

### End-to-End Tests

Validate the complete user workflow:

1. Create a project.
2. Create an endpoint.
3. Configure a scenario.
4. Start the virtual API.
5. Send HTTP requests.
6. Inspect generated responses.
7. Verify request history.

Concurrency tests must verify that parallel requests do not cause duplicate or invalid scenario transitions.

## 16. Build and Development Tooling

**Package Manager:** pnpm

**Monorepo Orchestration:** Turborepo

**Language:** TypeScript

**Runtime:** Node.js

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
    "docker:up": "docker compose up --build",
    "docker:down": "docker compose down",
    "db:generate": "pnpm --filter @ordin/database db:generate",
    "db:migrate": "pnpm --filter @ordin/database db:migrate"
  }
}
```

The exact commands should be aligned with the package scripts as implementation progresses.

## 17. Deployment Model

The initial deployment model consists of one ORDIN environment with multiple application containers and one PostgreSQL instance.

```mermaid
flowchart TB
    Internet[Internet]
    Nginx[Nginx]

    subgraph DockerEnvironment[ORDIN Docker Environment]
        Web[Web Container]
        API[Management API Container]
        Runtime[Runtime Container]
        Postgres[(PostgreSQL Container)]
    end

    Internet --> Nginx

    Nginx --> Web
    Nginx --> API
    Nginx --> Runtime

    API --> Postgres
    Runtime --> Postgres
```

This architecture provides process isolation and independent application deployment while retaining a simple operational model.

Horizontal Runtime scaling may be introduced later, provided scenario transitions remain safe across multiple runtime instances.

## 18. Future Architectural Extensions

The following capabilities are not required for the initial version:

- Redis for distributed coordination and caching.
- Background job processing.
- Event-driven request inspection.
- Runtime configuration versioning.
- Horizontal Runtime scaling.
- Multi-region deployment.
- OpenAPI import.
- Custom response scripting.
- Advanced observability infrastructure.
- Team-based access control.

Any new infrastructure component must solve a demonstrated architectural requirement.

## 19. Architecture Decision Summary

| Decision              | Selected Approach            |
| --------------------- | ---------------------------- |
| Architectural style   | Modular Monolith             |
| Repository structure  | Monorepo                     |
| Package manager       | pnpm                         |
| Build orchestration   | Turborepo                    |
| Frontend              | Next.js                      |
| Backend               | Fastify                      |
| Runtime               | Separate Fastify application |
| Database              | PostgreSQL                   |
| ORM                   | Prisma                       |
| Validation            | Zod                          |
| Infrastructure        | Docker Compose               |
| Reverse proxy         | Nginx                        |
| Cache / coordination  | No Redis initially           |
| Communication         | HTTP / JSON                  |
| Internal architecture | Domain-oriented packages     |

## 20. Architectural Goal

ORDIN should provide a modular, reproducible, and independently executable API simulation environment.

The architecture must allow developers to manage virtual APIs, execute realistic backend scenarios, and inspect runtime behavior without introducing unnecessary infrastructure complexity.

**Build a modular system with a reliable simulation runtime, not a distributed system for the sake of having one.**
