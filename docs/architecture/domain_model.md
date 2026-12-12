# ORDIN — Domain Model

**Product:** ORDIN  
**Document:** Domain Model  
**Status:** Proposed  
**Version:** 1.0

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

### 2.2 Runtime Domain

Responsible for executing virtual API requests.

It includes:

- Simulation Sessions
- Request Executions
- Scenario State
- Response Generation
- Runtime Events

The Management Domain defines how an API should behave.

The Runtime Domain executes that behavior when external applications send HTTP requests.

## 3. Core Entities

### 3.1 User

Represents an authenticated ORDIN user.

**Responsibilities:**

- Own API projects.
- Authenticate with the management platform.
- Manage personal resources.
- Access authorized project configurations.

**Attributes:**

| Field        | Type     | Description            |
| ------------ | -------- | ---------------------- |
| id           | UUID     | Unique user identifier |
| email        | String   | User email             |
| passwordHash | String   | Hashed password        |
| createdAt    | DateTime | Creation timestamp     |
| updatedAt    | DateTime | Last update timestamp  |

**Relationships:**

- One User can own multiple Projects.

### 3.2 Project

Represents an isolated virtual API environment.

A project contains endpoint definitions, scenarios, and runtime configurations.

**Responsibilities:**

- Organize API endpoints.
- Provide a unique runtime identifier.
- Define project-level runtime settings.
- Serve as the isolation boundary for API configurations.

**Attributes:**

| Field       | Type     | Description               |
| ----------- | -------- | ------------------------- |
| id          | UUID     | Unique project identifier |
| ownerId     | UUID     | Project owner             |
| name        | String   | Project name              |
| description | String?  | Optional description      |
| slug        | String   | Unique runtime identifier |
| status      | Enum     | ACTIVE / ARCHIVED         |
| createdAt   | DateTime | Creation timestamp        |
| updatedAt   | DateTime | Last update timestamp     |

**Relationships:**

- Belongs to one User.
- Contains multiple Endpoints.
- Contains multiple Scenarios.
- Contains multiple Simulation Sessions.
- Contains multiple Request Executions.

### 3.3 Endpoint
