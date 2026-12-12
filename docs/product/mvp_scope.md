# ORDIN — MVP Scope

**Product:** ORDIN  
**Category:** API Simulation Platform  
**Document:** MVP Scope  
**Status:** Proposed  
**Version:** 1.0

## 1. Purpose

This document defines the scope, functional requirements, and implementation boundaries of the Minimum Viable Product (MVP) of ORDIN.

The objective is to deliver a functional API simulation platform that allows developers to create virtual APIs, configure endpoint behavior, execute stateful scenarios, and inspect incoming HTTP requests.

The MVP must demonstrate the core value of ORDIN: simulating realistic backend behavior without implementing an actual backend service.

## 2. MVP Objective

A developer should be able to:

1. Create an API project.
2. Configure HTTP endpoints.
3. Define response status codes, headers, and JSON bodies.
4. Configure request matching rules.
5. Create stateful scenarios.
6. Simulate response delays and failures.
7. Deploy the virtual API to an accessible runtime URL.
8. Send requests from an external application or HTTP client.
9. Inspect incoming requests and generated responses.

The complete workflow must work without requiring users to write backend code.

## 3. Core Modules

### 3.1 Project Management

Provides basic organization for virtual API projects.

**Features:**

- Create API projects.
- Rename projects.
- Delete projects.
- View project details.
- Generate a unique runtime identifier.
- Configure project-level settings.

**Out of scope:**

- Team collaboration.
- Role-based access control.
- Complex workspace hierarchies.

### 3.2 Endpoint Designer

Allows developers to define virtual HTTP endpoints.

**Features:**

- Create, edit, and delete endpoints.
- Configure HTTP methods:
  - GET
  - POST
  - PUT
  - PATCH
  - DELETE
- Define endpoint paths.
- Configure HTTP status codes.
- Define JSON response bodies.
- Configure response headers.
- Enable or disable endpoints.
- Validate endpoint configurations.

**Example:**

`GET /api/products`

Response:

```json
{
  "products": [
    {
      "id": "prod_001",
      "name": "MacBook Pro",
      "price": 1999
    }
  ]
}
```

### 3.3 Request Matching

Determines which endpoint configuration should handle an incoming request.

**MVP matching capabilities:**

- HTTP method matching.
- URL path matching.
- Path parameters.
- Query parameter matching.
- Basic header matching.

**Example:**

`GET /api/products/:id`

Request:

`GET /api/products/42`

The runtime should resolve the path parameter:

```json
{
  "params": {
    "id": "42"
  }
}
```

When multiple configurations could match a request, the runtime must apply a deterministic priority and matching strategy.

### 3.4 Scenario Engine

The central execution component of ORDIN.

Allows developers to define sequences of responses and simulate APIs that change their behavior over time.

**MVP features:**

- Create and edit scenarios.
- Define ordered scenario steps.
- Configure response data for each step.
- Advance scenario state after matching requests.
- Maintain independent scenario state per simulation session.
- Reset scenario state.
- Inspect the current scenario state.

**Example: Order Processing**

Endpoint:

`POST /api/orders/:id/process`

Scenario:

| Step | Response       | Status |
| ---- | -------------- | ------ |
| 1    | Order accepted | 201    |
| 2    | Processing     | 202    |
| 3    | Completed      | 200    |

Each matching request advances the scenario to its next configured step.

The scenario engine must define behavior for:

- First request.
- Subsequent requests.
- Final scenario step.
- Requests after completion.
- Scenario reset.
- Concurrent requests.
