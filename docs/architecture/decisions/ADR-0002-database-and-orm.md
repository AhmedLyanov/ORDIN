# ADR-0002: Database and ORM Selection

**Status:** Accepted  
**Date:** 2026-12-12  
**Decision Owners:** ORDIN Architecture  
**Related Documents:**
- `docs/architecture/SYSTEM_ARCHITECTURE.md`
- `docs/architecture/DOMAIN_MODEL.md`
- `docs/architecture/decisions/ADR-0001-modular-monolith.md`

## 1. Context

ORDIN requires persistent storage for both API configuration and runtime execution state.

The platform must store:

- Users and Projects.
- Endpoints and their configurations.
- Scenarios and Scenario Steps.
- Simulation Sessions.
- Scenario Executions.
- Request Execution history.
- Chaos Configurations.

The database must support relational data, transactional operations, and concurrency-safe state transitions.

In particular, multiple requests may attempt to advance the same Scenario Execution concurrently. The persistence layer must prevent inconsistent state and duplicate scenario transitions.

The selected database technology must also integrate with the existing TypeScript monorepo and remain suitable for future scaling.

## 2. Decision

ORDIN will use:

- **Database:** PostgreSQL
- **ORM:** Prisma
- **Database Driver:** PostgreSQL driver (`pg`)
- **Prisma Adapter:** `@prisma/adapter-pg`
- **Database Package:** `@ordin/database`

PostgreSQL will serve as the primary persistence layer for the platform.

Prisma will provide database schema management, migrations, type-safe database access, and transaction support.

Both Management and Runtime modules will use the shared database package.

## 3. Why PostgreSQL

PostgreSQL was selected because ORDIN requires reliable relational data management and transactional consistency.

Key reasons:

- Strong relational data modeling.
- Foreign key constraints.
- ACID transactions.
- Row-level locking.
- Unique constraints and indexes.
- JSONB support for flexible API response configurations.
- Mature ecosystem and tooling.
- Compatibility with Prisma.
- Suitable for structured configuration and runtime execution data.

PostgreSQL provides the consistency guarantees required for stateful scenario execution.

## 4. Why Prisma

Prisma was selected as the primary ORM for database access.

Key reasons:

- Type-safe database queries.
- Generated TypeScript Client.
- Declarative schema management.
- Migration tooling.
- Transaction support.
- Integration with TypeScript.
- Clear data model definitions.

Prisma reduces repetitive database access code and helps maintain consistency between the database schema and application types.

Prisma is an infrastructure tool and must not become the source of domain business rules.

## 5. Alternatives Considered

### 5.1 MongoDB

**Rejected for the initial architecture.**

ORDIN contains strongly related entities and requires transactional state transitions.

A relational database provides a more natural model for Projects, Endpoints, Scenarios, Sessions, and Scenario Executions.

MongoDB could support parts of the system, but its document-oriented model does not provide a compelling advantage for the initial requirements.

### 5.2 Drizzle ORM

**Not selected.**

Drizzle offers a TypeScript-oriented SQL approach and provides more direct control over SQL queries.

However, Prisma was selected to establish a consistent schema-first workflow and generated database client.

Drizzle remains a possible alternative if future requirements justify changing the persistence layer.

### 5.3 Raw SQL

**Not selected as the primary database access approach.**

Raw SQL remains permitted when required for database operations that are difficult or inefficient to express through Prisma.

Examples include:

- Advanced locking strategies.
- Specialized PostgreSQL queries.
- Performance-critical operations.
- Database-specific features.

Raw SQL must remain encapsulated within the database package.

## 6. Database Package Architecture

All database infrastructure must be centralized in:

`packages/database`

Responsibilities include:

- Prisma schema.
- Database migrations.
- Prisma Client generation.
- Client initialization.
- Repository implementations.
- Transaction utilities.
- Database-specific queries.

Proposed structure:

```text
packages/database/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── src/
│   ├── generated/
│   │   └── prisma/
│   ├── client.ts
│   ├── repositories/
│   ├── transactions/
│   └── index.ts
│
├── prisma.config.ts
└── package.json
```

The structure may evolve as the database layer grows.

The package must expose a controlled public API rather than allowing applications to depend on internal implementation paths.

## 7. Database Access Rules

The following rules are mandatory:

1. Applications must use the shared `@ordin/database` package.
2. Prisma Client initialization must be centralized.
3. Independent Prisma Client instances must not be created unnecessarily.
4. Database queries must not be scattered across HTTP route handlers.
5. Database-specific logic must remain inside the database infrastructure layer.
6. Domain business rules must not be implemented inside Prisma models or repositories.
7. Database migrations must be committed to version control.
8. Production schema changes must be applied through migrations.
9. Database credentials must be stored in environment variables.
10. Generated Prisma Client files must not be manually modified.

## 8. Transaction and Concurrency Requirements

Scenario execution is a critical consistency boundary.

A Scenario Execution contains the current progress of a Scenario within a Simulation Session.

When multiple requests attempt to advance the same execution, the system must prevent invalid transitions.

The Runtime Module must use transactional operations for state-changing execution logic.

The implementation must guarantee:

- Atomic state transitions.
- Consistent reads of execution state.
- Protection against concurrent updates.
- No accidental advancement of multiple steps for a single logical request.
- Isolation between independent Simulation Sessions.

PostgreSQL transaction mechanisms must be used where necessary.

Prisma interactive transactions may be used for multi-step operations.

When row-level locking is required, PostgreSQL-specific SQL may be used inside the database package.

The exact locking and isolation strategy will be defined in a separate architectural decision record.

## 9. JSON Data Storage

ORDIN supports configurable API responses and request matching rules.

PostgreSQL JSONB may be used for flexible structured configuration, including:

- Response bodies.
- Custom response headers.
- Request matching configuration.
- Scenario Step configuration.
- Chaos parameters.

JSONB must not replace relational modeling where relationships, constraints, or frequent structured queries are required.

Core entities and relationships must remain represented through relational tables.

## 10. Migration Strategy

Prisma Migrate will manage database schema evolution.

Development migrations should be created and reviewed as part of normal development.

Production deployments must apply committed migrations using the production migration workflow.

Migration rules:

- Every schema change must be represented by a migration.
- Existing migrations must not be silently rewritten after being shared.
- Destructive migrations require special review.
- Production data must not be deleted as part of ordinary deployment.
- Migration execution must be separated from application startup where appropriate.

Development command examples:

```bash
bun run db:generate
bun run db:migrate
bun run db:studio
```

Exact command names are defined in the database package scripts.

## 11. Environment Configuration

Database connection configuration must be provided through environment variables.

Example:

```env
DATABASE_URL="postgresql://ordin:password@localhost:5432/ordin"
```

The actual credentials must never be committed to version control.

The repository may contain `.env.example` with placeholder values.

Production and development environments must use separate credentials and database instances.

## 12. Consequences

### Positive Consequences

- Consistent relational data model.
- Type-safe database access.
- Centralized database infrastructure.
- Reliable transactional operations.
- Support for concurrency control.
- Easier schema evolution.
- Shared persistence implementation across backend modules.

### Negative Consequences

- Prisma introduces generated client code and build dependencies.
- Complex PostgreSQL-specific operations may require raw SQL.
- Schema changes require migration management.
- Database transactions must be designed carefully to avoid contention.
- Prisma abstractions may not cover every advanced PostgreSQL feature directly.

These trade-offs are acceptable for the initial ORDIN architecture.

## 13. Future Considerations

The following areas may require additional decisions:

- Database indexing strategy.
- Runtime execution history retention.
- Partitioning large Request Execution tables.
- Database backup and recovery.
- Connection pooling.
- Read replicas.
- Runtime horizontal scaling.
- Distributed transaction coordination.

These concerns should be addressed when actual usage and performance requirements become clearer.

## 14. Final Decision

PostgreSQL and Prisma are accepted as the primary persistence technologies for ORDIN.

All database infrastructure will be centralized in `@ordin/database`.

Management and Runtime modules will share the database infrastructure while maintaining independent business responsibilities.

Database transactions and concurrency control are mandatory for stateful Scenario Execution.

This decision establishes the persistence foundation for the initial ORDIN implementation.