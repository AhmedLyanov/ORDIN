# ORDIN — Domain Model

**Product:** ORDIN  
**Document:** Domain Model  
**Status:** Proposed  
**Version:** 1.1

## 1. Purpose

This document defines the core domain entities, their relationships, responsibilities, and business rules within ORDIN.

The domain model describes how API projects, endpoints, scenarios, simulation sessions, and request executions interact.

The primary objective is to establish a consistent domain foundation for the API Simulation Runtime and its management platform.

## 2. Domain Overview

ORDIN is built around two main domains:

### 2.1 Management Domain

Responsible for defining and managing virtual APIs.

It includes:

- Users
- Projects
- Endpoints
- Scenarios
- Scenario Steps
- Chaos Configurations

The Management Domain defines how virtual APIs should behave.

### 2.2 Runtime Domain

Responsible for executing virtual API requests.

It includes:

- Simulation Sessions
- Scenario Executions
- Request Executions
- Scenario State
- Response Generation
- Runtime Events

The Runtime Domain executes configurations defined in the Management Domain when external applications send HTTP requests.

## 3. Core Entities

### 3.1 User

Represents an authenticated ORDIN user.

**Responsibilities:**

- Own API projects.
- Authenticate with the management platform.
- Manage personal resources.
- Access authorized project configurations.

**Attributes:**

| Field | Type | Description |
|---|---|---|
| id | UUID | Unique user identifier |
| email | String | User email |
| passwordHash | String | Hashed password |
| createdAt | DateTime | Creation timestamp |
| updatedAt | DateTime | Last update timestamp |

**Relationships:**

- One User can own multiple Projects.

### 3.2 Project

Represents an isolated virtual API environment.

A project contains endpoint definitions, scenarios through its endpoints, and runtime configurations.

**Responsibilities:**

- Organize API endpoints.
- Provide a unique runtime identifier.
- Define project-level runtime settings.
- Serve as the isolation boundary for API configurations.
- Organize simulation sessions and request history.

**Attributes:**

| Field | Type | Description |
|---|---|---|
| id | UUID | Unique project identifier |
| ownerId | UUID | Project owner |
| name | String | Project name |
| description | String? | Optional description |
| slug | String | Unique runtime identifier |
| status | Enum | ACTIVE / ARCHIVED |
| createdAt | DateTime | Creation timestamp |
| updatedAt | DateTime | Last update timestamp |

**Relationships:**

- Belongs to one User.
- Contains multiple Endpoints.
- Contains multiple Simulation Sessions.
- Contains multiple Request Executions.

### 3.3 Endpoint

Represents a virtual HTTP endpoint exposed by an ORDIN project.

An endpoint defines the HTTP method and path used by external applications to send requests.

A single Endpoint can have multiple Scenarios describing different possible API behaviors.

**Responsibilities:**

- Define an HTTP method and route.
- Accept incoming HTTP requests.
- Provide a collection of available Scenarios.
- Define endpoint-level configuration.
- Serve as the entry point for scenario execution.

**Attributes:**

| Field | Type | Description |
|---|---|---|
| id | UUID | Unique endpoint identifier |
| projectId | UUID | Parent project identifier |
| name | String | Endpoint display name |
| path | String | HTTP route path |
| method | Enum | GET / POST / PUT / PATCH / DELETE |
| description | String? | Optional endpoint description |
| status | Enum | ACTIVE / DISABLED |
| createdAt | DateTime | Creation timestamp |
| updatedAt | DateTime | Last update timestamp |

**Relationships:**

- Belongs to one Project.
- Contains multiple Scenarios.
- Receives multiple Request Executions.

### 3.4 Scenario

Represents a defined behavior of a virtual API endpoint.

A Scenario describes how ORDIN should respond to incoming requests and how its internal execution state should change.

An Endpoint can contain multiple Scenarios, allowing developers to simulate different business situations without creating separate endpoints.

Examples:

- Successful Order
- Payment Failed
- Out of Stock
- Invalid Order Data

**Responsibilities:**

- Define a particular API behavior.
- Contain an ordered collection of Scenario Steps.
- Define the execution flow.
- Provide the configuration used by the Runtime Engine.
- Support different response outcomes and state transitions.

**Attributes:**

| Field | Type | Description |
|---|---|---|
| id | UUID | Unique scenario identifier |
| endpointId | UUID | Parent endpoint identifier |
| name | String | Scenario name |
| description | String? | Optional description |
| status | Enum | ACTIVE / DISABLED |
| createdAt | DateTime | Creation timestamp |
| updatedAt | DateTime | Last update timestamp |

**Relationships:**

- Belongs to one Endpoint.
- Contains multiple Scenario Steps.
- Can be executed by multiple Scenario Executions.

### 3.5 Scenario Step

Represents an individual execution step within a Scenario.

A Scenario consists of one or more steps that define how the virtual API behaves during execution.

For the initial MVP, Scenario Steps are executed sequentially. Conditional transitions can be introduced to support more advanced execution flows.

**Responsibilities:**

- Define an individual execution operation.
- Configure an HTTP response.
- Define response status codes, headers, and body.
- Configure execution delays.
- Define the next execution step where applicable.

**Attributes:**

| Field | Type | Description |
|---|---|---|
| id | UUID | Unique step identifier |
| scenarioId | UUID | Parent scenario identifier |
| name | String | Step name |
| order | Integer | Execution order |
| statusCode | Integer | HTTP response status code |
| responseHeaders | JSON | Response headers |
| responseBody | JSON | Response body |
| delayMs | Integer | Optional response delay in milliseconds |
| createdAt | DateTime | Creation timestamp |
| updatedAt | DateTime | Last update timestamp |

**Relationships:**

- Belongs to one Scenario.
- Can be referenced as the current step by multiple Scenario Executions.

### 3.6 Simulation Session

Represents an isolated simulation context for an external client interacting with a virtual API project.

A Simulation Session allows ORDIN to maintain execution state independently for different clients.

Multiple clients can use the same Project, Endpoint, and Scenario while maintaining separate execution states.

**Responsibilities:**

- Maintain an isolated simulation context.
- Associate runtime requests with a particular client session.
- Preserve scenario execution state.
- Track session activity.
- Support session expiration and cleanup.

**Attributes:**

| Field | Type | Description |
|---|---|---|
| id | UUID | Unique session identifier |
| projectId | UUID | Parent project identifier |
| createdAt | DateTime | Session creation timestamp |
| lastActivityAt | DateTime | Last activity timestamp |
| expiresAt | DateTime? | Optional expiration timestamp |
| status | Enum | ACTIVE / EXPIRED / TERMINATED |

**Relationships:**

- Belongs to one Project.
- Contains multiple Scenario Executions.
- Can be associated with multiple Request Executions.

### 3.7 Scenario Execution

Represents the execution state of a particular Scenario within a Simulation Session.

It connects a Scenario with a Simulation Session and maintains the current execution progress.

A single Scenario can have independent executions across multiple Simulation Sessions.

**Responsibilities:**

- Track the current Scenario Step.
- Maintain scenario execution state.
- Determine execution progress.
- Support scenario completion and reset.
- Ensure execution state remains isolated between sessions.

**Attributes:**

| Field | Type | Description |
|---|---|---|
| id | UUID | Unique execution identifier |
| sessionId | UUID | Parent simulation session identifier |
| scenarioId | UUID | Executed scenario identifier |
| currentStepId | UUID? | Current Scenario Step identifier |
| status | Enum | NOT_STARTED / RUNNING / COMPLETED / FAILED |
| startedAt | DateTime? | Execution start timestamp |
| completedAt | DateTime? | Execution completion timestamp |
| updatedAt | DateTime | Last state update timestamp |

**Relationships:**

- Belongs to one Simulation Session.
- References one Scenario.
- References the current Scenario Step.
- Can be associated with multiple Request Executions.

### 3.8 Request Execution

Represents an individual HTTP request processed by the ORDIN Runtime.

It records the incoming request, the selected endpoint and scenario, and the response generated by the Runtime Engine.

**Responsibilities:**

- Record incoming HTTP requests.
- Record generated HTTP responses.
- Track request processing time.
- Associate requests with simulation sessions.
- Provide data for the Request Inspector.
- Support debugging and runtime analysis.

**Attributes:**

| Field | Type | Description |
|---|---|---|
| id | UUID | Unique request execution identifier |
| projectId | UUID | Parent project identifier |
| endpointId | UUID | Matched endpoint identifier |
| sessionId | UUID? | Associated simulation session |
| scenarioExecutionId | UUID? | Associated scenario execution |
| method | String | Incoming HTTP method |
| path | String | Incoming request path |
| requestHeaders | JSON | Incoming request headers |
| requestBody | JSON? | Incoming request body |
| responseStatus | Integer | Generated HTTP status code |
| responseHeaders | JSON | Generated response headers |
| responseBody | JSON? | Generated response body |
| latencyMs | Integer | Request processing duration |
| createdAt | DateTime | Request execution timestamp |

**Relationships:**

- Belongs to one Project.
- References one Endpoint.
- Can belong to one Simulation Session.
- Can reference one Scenario Execution.

### 3.9 Chaos Configuration

Represents configuration for simulating abnormal API behavior.

Chaos Configurations allow developers to introduce unpredictable or controlled failures into virtual API responses.

**Responsibilities:**

- Simulate network latency.
- Introduce response delays.
- Simulate HTTP errors.
- Configure failure probabilities.
- Support testing of frontend error handling and resilience.

**Attributes:**

| Field | Type | Description |
|---|---|---|
| id | UUID | Unique configuration identifier |
| projectId | UUID | Parent project identifier |
| endpointId | UUID? | Optional endpoint identifier |
| scenarioId | UUID? | Optional scenario identifier |
| enabled | Boolean | Whether chaos simulation is enabled |
| latencyMinMs | Integer? | Minimum artificial latency |
| latencyMaxMs | Integer? | Maximum artificial latency |
| failureRate | Float | Probability of simulated failure |
| createdAt | DateTime | Creation timestamp |
| updatedAt | DateTime | Last update timestamp |

**Relationships:**

- Belongs to one Project.
- Can optionally target one Endpoint.
- Can optionally target one Scenario.

## 4. Domain Relationships

The primary domain hierarchy is:

```text
User
 └── Project
      ├── Endpoint
      │    └── Scenario
      │         └── ScenarioStep
      │
      ├── SimulationSession
      │    └── ScenarioExecution
      │         └── Scenario
      │
      ├── RequestExecution
      │
      └── ChaosConfiguration
```

The runtime execution relationships are:

```text
Incoming HTTP Request
        |
        v
     Project
        |
        v
     Endpoint
        |
        v
     Scenario
        |
        v
 SimulationSession
        |
        v
 ScenarioExecution
        |
        v
   ScenarioStep
        |
        v
  HTTP Response
```

A Simulation Session maintains independent execution state. The Scenario itself remains a reusable behavior definition shared by multiple sessions.

## 5. Core Business Rules

### 5.1 Project Isolation

- Every Endpoint belongs to exactly one Project.
- A Project has its own unique runtime identifier.
- Runtime requests must resolve to the correct Project.
- Project configurations must not be accessible across unauthorized project boundaries.

### 5.2 Endpoint Rules

- An Endpoint belongs to exactly one Project.
- An Endpoint is identified by its HTTP method and path within its Project.
- An Endpoint can contain multiple Scenarios.
- Disabled Endpoints must not accept runtime requests.

### 5.3 Scenario Rules

- Every Scenario belongs to exactly one Endpoint.
- An Endpoint can have multiple Scenarios.
- A Scenario must contain at least one Scenario Step before it can be executed.
- Disabled Scenarios cannot be selected for new executions.
- Scenario configuration defines behavior, not individual client execution state.

### 5.4 Scenario Step Rules

- Every Scenario Step belongs to exactly one Scenario.
- Steps have a defined execution order.
- The initial MVP executes steps sequentially.
- Each step defines the response returned during its execution.
- Advanced conditional transitions can be introduced in later iterations.

### 5.5 Simulation Session Rules

- A Simulation Session belongs to exactly one Project.
- Each session has an independent execution state.
- Different sessions must never share mutable scenario execution state.
- Session expiration must be handled by the Runtime.
- A session can contain multiple Scenario Executions.

### 5.6 Scenario Execution Rules

- A Scenario Execution belongs to one Simulation Session and one Scenario.
- Each session maintains its own execution progress.
- Executing a Scenario in one session must not affect its execution in another session.
- Scenario execution state must be updated consistently when requests are processed.
- Concurrent requests within the same session must not cause invalid state transitions.

### 5.7 Request Execution Rules

- Every processed runtime request should produce a Request Execution record.
- Request Executions must be associated with the resolved Project and Endpoint.
- Session and Scenario Execution references are optional when a request does not use stateful scenario execution.
- Request history must remain isolated by Project.

### 5.8 Chaos Simulation Rules

- Chaos behavior can be configured at different scopes.
- Chaos settings must not modify the underlying Scenario definition.
- Simulated failures and delays must be reflected in Request Execution records.

## 6. Runtime Execution Lifecycle

The Runtime processes incoming HTTP requests through the following conceptual lifecycle:

1. Receive an incoming HTTP request.
2. Resolve the target Project using its runtime identifier.
3. Match the request to an Endpoint using its HTTP method and path.
4. Validate that the Project and Endpoint are active.
5. Resolve the Simulation Session when session-based execution is required.
6. Determine the Scenario selected for execution.
7. Retrieve or initialize the corresponding Scenario Execution.
8. Resolve the current Scenario Step.
9. Apply configured response behavior and Chaos settings.
10. Generate the HTTP response.
11. Update Scenario Execution state.
12. Record the Request Execution.

The lifecycle describes the logical processing flow. The exact API contracts, request headers, transaction boundaries, and execution mechanisms are defined in the system architecture and runtime specifications.

## 7. MVP Scope and Future Extensions

The domain model establishes a foundation for the initial MVP while allowing future extensions.

### 7.1 MVP Capabilities

- User-owned Projects.
- Multiple Endpoints per Project.
- Multiple Scenarios per Endpoint.
- Sequential Scenario Steps.
- Independent Simulation Sessions.
- Scenario Execution state tracking.
- Configurable HTTP responses.
- Basic response delays.
- Basic chaos simulation.
- Request execution history.

### 7.2 Future Extensions

- Visual graph-based Scenario Editor.
- Conditional branches and transitions.
- Advanced scenario execution logic.
- Scenario versioning.
- Dynamic response templates.
- Request-based response conditions.
- Advanced chaos simulation.
- Runtime event streaming.
- Advanced request inspection and analytics.

## 8. Architectural Considerations

The domain model is independent of the underlying persistence and transport implementation.

The initial implementation uses:

- PostgreSQL as the primary relational database.
- Prisma as the ORM.
- Fastify as the backend HTTP framework.
- TypeScript as the primary implementation language.

The Management and Runtime domains are implemented as separate modules within a single backend application for the initial MVP.

This separation establishes clear responsibilities without introducing unnecessary distributed-system complexity.

## 9. Document Status

This document represents the proposed domain model for ORDIN.

Changes to core entities, relationships, and business rules should be reflected in this document as the product architecture evolves.

Architecture decisions that introduce significant structural changes should be recorded in separate Architecture Decision Records (ADRs).