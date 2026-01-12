# Design Document: Application Setup

**Feature**: `application-setup`  
**Version**: 1.1  
**Last Updated**: 2026-01-11  
**Status**: Design Approved

---

## Overview

**Purpose**: This feature delivers the foundational infrastructure and application shell for the Reunitus Command Center, establishing the project structure, build tooling, UI framework, serverless backend, and deployment pipeline that all subsequent features will build upon.

**Users**: Development team members implementing Activity queues, authentication, dashboard, and NetTracer integration features will utilize this foundation for building type-safe, testable, and deployable components.

**Impact**: Establishes a greenfield codebase with modern full-stack serverless architecture, creating the technical foundation for the rapid 5-day MVP pilot.

### Goals

- Establish a monorepo structure with clear separation between frontend, backend, shared types, and infrastructure
- Deliver a responsive React application shell with type-safe routing and Material UI design system
- Create a serverless backend framework with standardized Lambda patterns and Aurora connectivity
- Provide Infrastructure as Code for repeatable, environment-aware deployments

**Success Criteria**:
- ✅ `yarn dev` starts frontend with hot reload and placeholder routes
- ✅ Backend health check Lambda responds via API Gateway
- ✅ Infrastructure deploys to AWS dev environment successfully
- ✅ Frontend can call backend API and handle responses/errors
- ✅ All linting and build scripts execute without errors

### Non-Goals

- Authentication implementation (deferred to separate specification)
- Activity queue business logic (deferred to separate specification)
- Production database schema and migrations (MVP establishes connectivity only)
- CI/CD pipeline automation (manual deployment acceptable for MVP)

---

## Architecture

### Architecture Pattern & Boundary Map

**Selected Pattern**: **Serverless Full-Stack** with clear frontend/backend separation

```mermaid
graph TB
    subgraph "Frontend Layer"
        Browser[Web Browser]
        ReactApp[React SPA<br/>Vite + TypeScript]
        Router[TanStack Router]
        QueryClient[TanStack Query]
        MUI[Material UI]
    end
    
    subgraph "API Gateway Layer"
        APIGW[AWS API Gateway<br/>HTTP API]
    end
    
    subgraph "Backend Layer"
        Health[Health Check Lambda]
        FutureLambdas[Future Feature Lambdas]
        DBClient[Drizzle ORM Client]
    end
    
    subgraph "Data Layer"
        Aurora[(Aurora MySQL)]
        Secrets[AWS Secrets Manager]
    end
    
    subgraph "Infrastructure Layer"
        SAM[AWS SAM Templates]
        CFN[CloudFormation]
    end
    
    Browser --> ReactApp
    ReactApp --> Router
    ReactApp --> QueryClient
    ReactApp --> MUI
    QueryClient --> APIGW
    APIGW --> Health
    APIGW --> FutureLambdas
    FutureLambdas -.-> DBClient
    DBClient --> Aurora
    FutureLambdas --> Secrets
    SAM --> CFN
    CFN --> APIGW
    CFN --> Health
    CFN --> Aurora
```

**Architecture Integration**:
- **Domain Boundaries**: Clear separation between presentation (frontend), API (Gateway), business logic (Lambda), and persistence (Aurora)
- **Dependency Flow**: Unidirectional: Frontend → API Gateway → Lambda → Database (no reverse dependencies)
- **Shared Concerns**: TypeScript types shared via `/shared/` directory with @shared alias
- **Steering Compliance**: Follows feature-first organization, path alias conventions, and TypeScript strict mode requirements

**Rationale**:
- Serverless Lambda provides auto-scaling and cost efficiency for pilot workload
- API Gateway decouples frontend from backend, enabling independent deployment
- Vite + React 18 provides fast dev experience with modern ESM tooling
- Material UI accelerates UI development with consistent design system

### Technology Stack

| Layer | Choice / Version | Role in Feature | Notes |
|-------|------------------|-----------------|-------|
| Frontend Build | Vite 6.x | Build tooling, HMR, code splitting | ESM-native, faster than CRA |
| Frontend Framework | React 18.x | UI component framework | Concurrent features enabled |
| Routing | TanStack Router 1.x | Type-safe client-side routing | File-based routing structure |
| Server State | TanStack Query 5.x | API caching and state management | Unified API pattern |
| UI Components | Material UI 6.x | Design system and components | Theme-based customization |
| Backend Runtime | Node.js 20.x | Lambda execution environment | LTS with ES2023 support |
| Backend Bundler | esbuild | TypeScript compilation and bundling | Via SAM BuildMethod |
| ORM | Drizzle ORM 0.38.x | Aurora MySQL connectivity | Lightweight, no code generation |
| Infrastructure | AWS SAM | Lambda, API Gateway, IAM definitions | YAML template format |
| Database | Aurora MySQL | Relational data storage | VPC connectivity required |

---

## System Flows

### Application Bootstrap Flow

```mermaid
sequenceDiagram
    participant Browser
    participant Vite
    participant Router
    participant QueryClient
    participant Layout

    Browser->>Vite: Load index.html
    Vite->>Browser: Bundle + Assets
    Browser->>Router: Initialize Routes
    Router->>QueryClient: Setup Provider
    QueryClient->>Layout: Render App Shell
    Layout->>Browser: Display UI
```

### API Request Flow

```mermaid
sequenceDiagram
    participant Component
    participant Query as TanStack Query
    participant APIClient
    participant Gateway as API Gateway
    participant Lambda
    participant Drizzle
    participant Aurora

    Component->>Query: useQuery hook
    Query->>APIClient: fetch request
    APIClient->>Gateway: HTTP request
    Gateway->>Lambda: Invoke handler
    Lambda->>Drizzle: Database query
    Drizzle->>Aurora: SQL query
    Aurora-->>Drizzle: Results
    Drizzle-->>Lambda: Typed data
    Lambda-->>Gateway: JSON response
    Gateway-->>APIClient: HTTP response
    APIClient-->>Query: Parse response
    Query-->>Component: Cached data
```

### Error Boundary Recovery Flow

```mermaid
flowchart TD
    A[Component Renders] --> B{Error Thrown?}
    B -->|No| C[Display Content]
    B -->|Yes| D[Error Boundary Catches]
    D --> E[Log Error]
    E --> F[Display Error UI]
    F --> G{User Action}
    G -->|Retry| H[Reset Boundary]
    H --> A
    G -->|Navigate| I[Route to Safe Page]
```

---

## Requirements Traceability

| Requirement | Summary | Components | Interfaces | Flows |
|-------------|---------|------------|------------|-------|
| 1.1-1.9 | Project structure and build | Monorepo setup, package.json, tsconfig, vite.config, esbuild config | N/A | Development Workflow |
| 2.1-2.7 | Client-side routing | TanStack Router, route definitions, 404 page | Route tree, navigation hooks | Frontend Navigation Flow |
| 3.1-3.6 | Application layout | AppLayout, Header, Sidebar, responsive components | Layout props, theme config | Frontend Navigation Flow |
| 4.1-4.5 | API client infrastructure | API client, TanStack Query, services layer | Service interfaces, query hooks | Development Workflow |
| 5.1-5.5 | Loading and error states | Error Boundary, loading components | Error display props | Frontend Navigation Flow |
| 6.1-6.6 | Backend project structure | Backend directory structure, package.json, tsconfig | N/A | Build and Deployment Flow |
| 7.1-7.6 | Lambda function framework | Base handler, response utilities, health check | Handler types, API Gateway event/response | Build and Deployment Flow |
| 8.1-8.7 | Infrastructure as Code | SAM templates, API Gateway, IAM roles | CloudFormation resources | Build and Deployment Flow |
| 9.1-9.6 | Database connectivity | Drizzle ORM config, db client, VPC setup | DB client interface, connection pool | N/A (foundation only) |

---

## Components and Interfaces

### Component Summary

| Component | Domain/Layer | Intent | Req Coverage | Key Dependencies | Contracts |
|-----------|--------------|--------|--------------|------------------|-----------|
| **Frontend Components** |
| AppLayout | UI / Layout | Persistent shell with header, sidebar, content area | 3.1-3.6 | Router (P0), MUI (P0) | State |
| Header | UI / Layout | Top navigation bar with logo and user placeholder | 3.1 | MUI (P0) | Props |
| Sidebar | UI / Layout | Navigation menu with queue categories | 3.2 | Router (P0), MUI (P0) | Props, State |
| ErrorBoundary | UI / Error Handling | Catch and display component errors | 5.2-5.3 | React (P0) | Props, State |
| LoadingSpinner | UI / Feedback | Global and inline loading indicators | 5.1 | MUI (P0) | Props |
| NotFoundPage | UI / Routes | 404 error page with navigation | 2.4 | Router (P0), MUI (P0) | N/A |
| **Frontend Infrastructure** |
| Router Config | Routing | TanStack Router setup and route tree | 2.1-2.7 | TanStack Router (P0) | Route definitions |
| QueryClient | API | TanStack Query configuration | 4.2 | TanStack Query (P0) | Query config |
| API Client | API | Centralized HTTP client | 4.1 | Axios (P0) | Service |
| Theme | Styling | Material UI theme configuration | 3.5-3.6 | MUI (P0) | Theme object |
| **Backend Components** |
| Health Check Handler | Lambda / Health | Service status endpoint | 7.5 | None | API |
| Base Handler | Lambda / Framework | Standardized Lambda wrapper | 7.1-7.4 | None | Service |
| Response Utils | Lambda / Framework | API Gateway response helpers | 7.3 | None | Service |
| DB Client | Database | Drizzle ORM connection manager | 9.1-9.5 | Drizzle (P0), MySQL2 (P0) | Service |
| **Infrastructure** |
| SAM Template | IaC | CloudFormation resource definitions | 8.1-8.7 | AWS SAM (P0) | CloudFormation |
| API Gateway | IaC | HTTP API resource | 8.2 | Lambda functions (P0) | AWS resource |
| Lambda Functions | IaC | Function resources with IAM roles | 8.3, 8.6 | API Gateway (P0) | AWS resource |

---

### Frontend Layer

#### AppLayout

| Field | Detail |
|-------|--------|
| Intent | Provide persistent application shell with responsive layout |
| Requirements | 3.1, 3.2, 3.3, 3.4 |

**Responsibilities & Constraints**
- Render persistent header and sidebar across all routes
- Manage responsive layout (desktop sidebar, mobile drawer)
- Provide main content area for route components
- Handle sidebar open/close state for mobile

**Dependencies**
- Inbound: Router outlet — renders child routes (P0)
- Outbound: Header component — renders app header (P0)
- Outbound: Sidebar component — renders navigation menu (P0)
- External: Material UI — Box, Drawer, useMediaQuery (P0)

**Contracts**: State [x]

##### State Management

**State Model**:
```typescript
interface AppLayoutState {
  sidebarOpen: boolean; // Mobile drawer state
  isMobile: boolean;    // Computed from MUI breakpoint
}
```

**State Actions**:
- `toggleSidebar()` - Open/close mobile drawer
- `closeSidebar()` - Close drawer (called after navigation on mobile)

**Persistence**: In-memory only (resets on page refresh)

**Implementation Notes**
- Use MUI `useMediaQuery` with `theme.breakpoints.down('md')` to detect mobile
- Desktop: Sidebar is permanent drawer (240px width)
- Mobile: Sidebar is temporary drawer (overlay, 280px width)
- Close mobile drawer automatically after navigation

---

#### Header

| Field | Detail |
|-------|--------|
| Intent | Display application branding and user context placeholder |
| Requirements | 3.1 |

**Responsibilities & Constraints**
- Render "Reunitus Command Center" logo/title
- Display placeholder for user identity (name, avatar) - populated by auth spec
- Provide mobile menu toggle button (visible only on mobile)
- Maintain fixed height (64px) with elevation shadow

**Dependencies**
- Inbound: AppLayout — renders as persistent header (P0)
- Outbound: None
- External: Material UI — AppBar, Toolbar, IconButton, Typography (P0)

**Implementation Notes**
- AppBar positioned as `static` (not fixed to avoid z-index issues)
- Menu icon (hamburger) visible only on mobile, triggers `toggleSidebar()`
- User placeholder: `<Chip label="User (Auth Pending)" />` right-aligned

---

#### Sidebar

| Field | Detail |
|-------|--------|
| Intent | Provide navigation menu for Activity queue categories |
| Requirements | 3.2, 2.2, 2.3 |

**Responsibilities & Constraints**
- Display navigation items for primary routes
- Highlight active route based on current URL
- Handle navigation clicks with TanStack Router
- Support keyboard navigation (accessibility)

**Dependencies**
- Inbound: AppLayout — renders in drawer/permanent sidebar (P0)
- Outbound: TanStack Router Link — navigation (P0)
- External: Material UI — List, ListItemButton, ListItemIcon, ListItemText (P0)

**Contracts**: Props [x]

##### Props Interface

```typescript
interface SidebarProps {
  onNavigate?: () => void; // Called after navigation (mobile drawer close)
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}
```

**Navigation Items** (MVP routes):
```typescript
const navItems: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: <DashboardIcon /> },
  { label: 'Activity Queues', path: '/queues', icon: <QueueIcon /> },
  { label: 'Escalations', path: '/escalations', icon: <WarningIcon /> },
];
```

**Implementation Notes**
- Use `useLocation()` from TanStack Router to highlight active item
- Active item: `selected={true}` on ListItemButton, primary color background
- Call `onNavigate()` callback after click (AppLayout closes mobile drawer)

---

#### ErrorBoundary

| Field | Detail |
|-------|--------|
| Intent | Catch React component errors and display user-friendly fallback UI |
| Requirements | 5.2, 5.3, 5.5 |

**Responsibilities & Constraints**
- Catch errors thrown during component rendering, lifecycle methods, or effects
- Display fallback UI with error message (user-friendly, no stack traces in production)
- Provide "Retry" button to attempt re-rendering
- Log errors to console (dev) or error tracking service (production)

**Dependencies**
- Inbound: Router routes — wraps route components (P0)
- Outbound: None
- External: React.Component (class component for error boundary) (P0)

**Contracts**: State [x]

##### State Management

**State Model**:
```typescript
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}
```

**Error Handling**:
- `componentDidCatch(error, errorInfo)` - Log error details
- `static getDerivedStateFromError(error)` - Set hasError state
- `resetError()` - Clear error state and retry rendering

**Implementation Notes**
- Wrap each route component with ErrorBoundary in router config
- Fallback UI: Material UI Alert with severity="error"
- "Retry" button calls `setState({ hasError: false })` to attempt re-render
- Production mode: Display generic message, log error to monitoring service
- Dev mode: Display error message (not stack trace) with console.error

---

### API Layer (Frontend)

#### API Client

| Field | Detail |
|-------|--------|
| Intent | Centralized HTTP client for backend API communication |
| Requirements | 4.1, 4.5 |

**Responsibilities & Constraints**
- Configure base URL from environment variable `VITE_API_BASE_URL`
- Provide request/response interceptors for auth headers (future)
- Handle network errors and timeouts
- Return typed responses with error handling

**Dependencies**
- Inbound: Service functions — use for API calls (P0)
- Outbound: Backend API Gateway — HTTP requests (P0)
- External: Axios (P0)

**Contracts**: Service [x]

##### Service Interface

```typescript
interface ApiClient {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>>;
  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>>;
  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<ApiResponse<T>>;
  delete<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>>;
}

interface ApiResponse<T> {
  data: T;
  status: number;
  headers: Record<string, string>;
}

interface ApiError {
  message: string;
  status?: number;
  code?: string;
}
```

**Configuration**:
```typescript
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});
```

**Interceptors**:
- Request: Add auth token to headers (placeholder for auth spec)
- Response: Transform errors to ApiError format

**Implementation Notes**
- Environment variable: `VITE_API_BASE_URL` (e.g., `https://api.example.com`)
- Timeout: 10 seconds for all requests
- Error transformation: Extract error message from response body or use generic message
- Auth header placeholder: `if (token) config.headers.Authorization = Bearer ${token}`

---

#### QueryClient Configuration

| Field | Detail |
|-------|--------|
| Intent | Configure TanStack Query for server state management |
| Requirements | 4.2, 4.3 |

**Responsibilities & Constraints**
- Set default caching, refetch, and retry strategies
- Configure error handling for failed queries
- Provide QueryClientProvider to React app
- Define base query/mutation hooks pattern

**Dependencies**
- Inbound: React app root — wraps app with provider (P0)
- Outbound: API Client — used by query functions (P0)
- External: TanStack Query (P0)

**Contracts**: Service [x]

##### Service Interface

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,    // 5 minutes
      cacheTime: 10 * 60 * 1000,   // 10 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
```

**Base Query Hook Pattern**:
```typescript
// Example: Health check query
export const useHealthCheck = () => {
  return useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const response = await apiClient.get<{ status: string; timestamp: string }>('/health');
      return response.data;
    },
  });
};
```

**Base Mutation Hook Pattern**:
```typescript
// Example pattern for future mutations
export const useExampleMutation = () => {
  return useMutation({
    mutationFn: async (data: ExampleInput) => {
      const response = await apiClient.post<ExampleOutput>('/example', data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['example'] });
    },
  });
};
```

**Implementation Notes**
- Stale time: Data considered fresh for 5 minutes (reduces unnecessary refetches)
- Cache time: Unused data garbage collected after 10 minutes
- Retry: Queries retry once on failure, mutations don't retry
- Refetch on window focus disabled (reduces unnecessary requests)
- Query keys use array format for easy filtering: `['resource', id]`

---

### Backend Layer

#### Base Lambda Handler

| Field | Detail |
|-------|--------|
| Intent | Standardized wrapper for Lambda functions with error handling and logging |
| Requirements | 7.1, 7.2, 7.4, 7.7 |

**Responsibilities & Constraints**
- Parse and validate API Gateway HTTP API event structure
- Catch unhandled errors and return standardized error responses
- Log request ID, timestamp, and execution context
- Provide typed request/response utilities

**Dependencies**
- Inbound: Lambda functions — extend/use base handler (P0)
- Outbound: Response Utils — construct responses (P0)
- External: AWS Lambda types (P0)

**Contracts**: Service [x]

##### Service Interface

```typescript
import { APIGatewayProxyEventV2, APIGatewayProxyResultV2, Context } from 'aws-lambda';

interface HandlerOptions<TBody = unknown> {
  parseBody?: boolean; // Default true
  requireAuth?: boolean; // Default false (future auth spec)
}

type HandlerFunction<TBody = unknown, TResponse = unknown> = (
  event: APIGatewayProxyEventV2,
  body: TBody,
  context: Context
) => Promise<TResponse>;

export const createHandler = <TBody = unknown, TResponse = unknown>(
  handler: HandlerFunction<TBody, TResponse>,
  options: HandlerOptions<TBody> = {}
): ((event: APIGatewayProxyEventV2, context: Context) => Promise<APIGatewayProxyResultV2>) => {
  return async (event, context) => {
    try {
      // Log execution context
      console.log('Request ID:', context.requestId);
      console.log('Event:', JSON.stringify(event));
      
      // Parse body if needed
      let body: TBody | undefined;
      if (options.parseBody !== false && event.body) {
        body = JSON.parse(event.body) as TBody;
      }
      
      // Execute handler
      const result = await handler(event, body as TBody, context);
      
      // Return success response
      return createSuccessResponse(result);
    } catch (error) {
      console.error('Handler error:', error);
      return createErrorResponse(error);
    }
  };
};
```

**Preconditions**:
- Event is valid API Gateway HTTP API event structure
- Body is valid JSON if parseBody is true

**Postconditions**:
- Returns API Gateway-compatible response structure
- Errors are caught and formatted as error responses
- Request context is logged

**Implementation Notes**
- All Lambda functions should use `createHandler` wrapper
- Error handling: Catch all errors, log, and return 500 response
- Future auth: Check `options.requireAuth` and validate token from headers
- Request ID logging enables CloudWatch Logs correlation

---

#### Response Utilities

| Field | Detail |
|-------|--------|
| Intent | Construct API Gateway-compatible HTTP responses with proper headers |
| Requirements | 7.3 |

**Responsibilities & Constraints**
- Provide functions for success and error responses
- Set appropriate HTTP status codes
- Include CORS headers for frontend access
- Serialize response bodies to JSON

**Dependencies**
- Inbound: Base Handler, Lambda functions — construct responses (P0)
- Outbound: None
- External: AWS Lambda types (P0)

**Contracts**: Service [x]

##### Service Interface

```typescript
import { APIGatewayProxyResultV2 } from 'aws-lambda';

export const createSuccessResponse = <T>(
  data: T,
  statusCode: number = 200
): APIGatewayProxyResultV2 => {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*', // Configure per environment
      'Access-Control-Allow-Credentials': true,
    },
    body: JSON.stringify(data),
  };
};

export const createErrorResponse = (
  error: unknown,
  statusCode?: number
): APIGatewayProxyResultV2 => {
  const message = error instanceof Error ? error.message : 'Internal server error';
  const status = statusCode || (error as any).statusCode || 500;
  
  return {
    statusCode: status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Credentials': true,
    },
    body: JSON.stringify({
      error: message,
      statusCode: status,
    }),
  };
};

export const createValidationErrorResponse = (
  message: string,
  fields?: Record<string, string>
): APIGatewayProxyResultV2 => {
  return createErrorResponse({ message, fields }, 400);
};
```

**Implementation Notes**
- CORS origin: Wildcard (`*`) for dev, specific origin for production
- Error response includes `statusCode` in body for client parsing
- Validation errors: 400 status with field-level error details
- All responses include JSON content type header

---

#### Health Check Handler

| Field | Detail |
|-------|--------|
| Intent | Provide service status endpoint for monitoring and smoke tests |
| Requirements | 7.5 |

**Responsibilities & Constraints**
- Return service status and timestamp
- Respond quickly (no database checks in MVP)
- Enable API Gateway and deployment validation

**Dependencies**
- Inbound: API Gateway `/health` route (P0)
- Outbound: Response Utils — construct response (P0)
- External: None

**Contracts**: API [x]

##### API Contract

| Method | Endpoint | Request | Response | Errors |
|--------|----------|---------|----------|--------|
| GET | /health | None | HealthResponse | 500 |

**Response Schema**:
```typescript
interface HealthResponse {
  status: 'ok' | 'error';
  timestamp: string; // ISO 8601
  service: string;
  version: string;
}
```

**Example Response**:
```json
{
  "status": "ok",
  "timestamp": "2026-01-11T10:45:00.000Z",
  "service": "reunitus-command-center",
  "version": "1.0.0"
}
```

**Implementation**:
```typescript
export const handler = createHandler(async (event, body, context) => {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'reunitus-command-center',
    version: process.env.VERSION || '1.0.0',
  };
});
```

**Implementation Notes**
- No authentication required (public endpoint)
- No database check (keep response time < 100ms)
- Future: Add database connectivity check in separate `/health/deep` endpoint

---

#### Database Client

| Field | Detail |
|-------|--------|
| Intent | Manage database connections with connection pooling for Lambda |
| Requirements | 9.1, 9.4, 9.5, 9.6 |

**Responsibilities & Constraints**
- Initialize Drizzle ORM with MySQL connection
- Manage connection pool appropriate for Lambda execution model
- Load database credentials from environment variables or Secrets Manager
- Provide typed database client for queries

**Dependencies**
- Inbound: Lambda functions — use for database queries (P1)
- Outbound: Aurora MySQL — database connection (P0)
- External: Drizzle ORM, MySQL2 (P0)

**Contracts**: Service [x]

##### Service Interface

```typescript
import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';

interface DbConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

let dbClient: ReturnType<typeof drizzle> | null = null;
let pool: mysql.Pool | null = null;

export const getDbClient = async () => {
  if (dbClient) return dbClient;
  
  const config = await loadDbConfig();
  
  pool = mysql.createPool({
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    connectionLimit: 1, // Lambda: Use 1 connection per function instance
    waitForConnections: true,
    queueLimit: 0,
  });
  
  dbClient = drizzle(pool);
  return dbClient;
};

const loadDbConfig = async (): Promise<DbConfig> => {
  // Priority: Environment variables > Secrets Manager
  if (process.env.DB_HOST) {
    return {
      host: process.env.DB_HOST!,
      port: Number(process.env.DB_PORT || 3306),
      database: process.env.DB_NAME!,
      user: process.env.DB_USER!,
      password: process.env.DB_PASSWORD!,
    };
  }
  
  // Load from Secrets Manager (future implementation)
  throw new Error('Database configuration not found');
};
```

**Connection Pooling Strategy**:
- Lambda reuses function instances: Connection pool survives across invocations
- Pool size: 1 connection per function instance (avoid exhausting database connections)
- Connection timeout: 10 seconds
- Idle timeout: 900 seconds (15 minutes, matches Lambda max duration)

**Implementation Notes**
- Environment variables: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- Secrets Manager: Future implementation for production security
- Error handling: Retry connection with exponential backoff (max 3 attempts)
- Lambda VPC: Requires VPC configuration in SAM template for Aurora access

---

### Infrastructure Layer

#### SAM Template

| Field | Detail |
|-------|--------|
| Intent | Define all AWS resources for the Command Center backend |
| Requirements | 8.1-8.7 |

**Responsibilities & Constraints**
- Define API Gateway HTTP API with CORS configuration
- Define Lambda functions with runtime, memory, and timeout settings
- Define IAM roles with least-privilege permissions
- Support multiple deployment environments via parameters
- Output API Gateway endpoint URL for frontend configuration

**Dependencies**
- Inbound: Deployment command (`sam deploy`) (P0)
- Outbound: CloudFormation — creates AWS resources (P0)
- External: AWS SAM CLI (P0)

**Contracts**: CloudFormation Template [x]

##### Template Structure

**File**: `/infra/template.yaml`

```yaml
AWSTemplateFormatVersion: '2010-09-09'
Transform: AWS::Serverless-2016-10-31
Description: Reunitus Command Center Backend Infrastructure

Parameters:
  Environment:
    Type: String
    Default: dev
    AllowedValues: [dev, staging, prod]
    Description: Deployment environment
  
  CorsOrigin:
    Type: String
    Default: '*'
    Description: CORS allowed origin (use specific domain in prod)

Globals:
  Function:
    Runtime: nodejs20.x
    Timeout: 30
    MemorySize: 256
    Environment:
      Variables:
        NODE_ENV: !Ref Environment
        LOG_LEVEL: info

Resources:
  # API Gateway HTTP API
  HttpApi:
    Type: AWS::Serverless::HttpApi
    Properties:
      StageName: !Ref Environment
      CorsConfiguration:
        AllowOrigins:
          - !Ref CorsOrigin
        AllowHeaders:
          - Content-Type
          - Authorization
        AllowMethods:
          - GET
          - POST
          - PUT
          - DELETE
          - OPTIONS
        AllowCredentials: true
  
  # Health Check Lambda
  HealthFunction:
    Type: AWS::Serverless::Function
    Properties:
      FunctionName: !Sub ${AWS::StackName}-health
      CodeUri: ../backend/dist/functions/health/
      Handler: index.handler
      Events:
        HealthApi:
          Type: HttpApi
          Properties:
            ApiId: !Ref HttpApi
            Path: /health
            Method: GET
      Policies:
        - Statement:
          - Effect: Allow
            Action:
              - logs:CreateLogGroup
              - logs:CreateLogStream
              - logs:PutLogEvents
            Resource: '*'

Outputs:
  ApiEndpoint:
    Description: API Gateway endpoint URL
    Value: !Sub https://${HttpApi}.execute-api.${AWS::Region}.amazonaws.com/${Environment}
  
  HealthFunctionArn:
    Description: Health Check Lambda ARN
    Value: !GetAtt HealthFunction.Arn
```

**Environment Parameters**:
- `dev`: Development environment with permissive CORS
- `staging`: Staging environment with specific CORS origin
- `prod`: Production environment with strict CORS and logging

**Deployment Command**:
```bash
sam build && sam deploy --parameter-overrides Environment=dev CorsOrigin=http://localhost:5173
```

**Implementation Notes**
- HTTP API (not REST API): Lower latency, simpler configuration
- Lambda runtime: Node.js 20 (LTS support until 2026-04)
- Timeout: 30 seconds (adjust per function as needed)
- Memory: 256 MB (sufficient for API handlers, increase for CPU-bound tasks)
- IAM: CloudWatch Logs permission for all functions
- Future: Add VPC configuration for database access

---

## Data Models

### Domain Model

The App Shell MVP does not introduce business domain entities. The primary data structures are:

- **Route State**: Navigation location and parameters
- **API Response Envelopes**: Standard success/error structures
- **Theme Configuration**: Design tokens and component overrides

### Logical Data Model

**API Response Structure**:

```typescript
// Success envelope
interface SuccessResponse<T> {
  data: T;
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
  };
}

// Error envelope
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}
```

**Route Parameter Types**:

```typescript
interface QueueRouteParams {
  queueType: 'damage' | 'missing-article' | 'messages' | 'matches-100' | 'matches-70-99';
}

interface SearchParams {
  page?: number;
  filter?: string;
}
```

### Physical Data Model

The App Shell MVP establishes database connectivity but does not define business tables. The Drizzle schema contains:

```typescript
// /backend/src/db/schema.ts
import { mysqlTable, varchar, timestamp, int } from 'drizzle-orm/mysql-core';

// Placeholder for future Activity model
// export const activities = mysqlTable('activities', {
//   id: varchar('id', { length: 36 }).primaryKey(),
//   type: varchar('type', { length: 50 }).notNull(),
//   status: varchar('status', { length: 20 }).notNull(),
//   createdAt: timestamp('created_at').defaultNow(),
// });
```

---

## Error Handling

### Error Strategy

The App Shell implements a layered error handling strategy:

1. **Component Level**: Try-catch in async operations with local error state
2. **Page Level**: Error Boundary catches React rendering errors
3. **API Level**: TanStack Query handles request errors with retry logic
4. **Lambda Level**: BaseHandler catches unhandled exceptions

### Error Categories and Responses

**User Errors (4xx)**:
- 400 Bad Request → Field validation errors displayed inline
- 404 Not Found → Route to NotFoundPage with navigation options
- 422 Unprocessable → Business rule violation with explanation

**System Errors (5xx)**:
- 500 Internal Server Error → Generic error with retry option
- 503 Service Unavailable → Connection error with retry guidance
- 504 Gateway Timeout → Request timeout with retry option

**Network Errors**:
- Connection refused → ConnectionError component with offline indicator
- Request aborted → Silent handling (user navigated away)

### Monitoring

- Frontend: Console logging in development; error boundary logs in production
- Backend: Structured JSON logging to CloudWatch with request ID correlation
- Health Check: `/health` endpoint for uptime monitoring

---

## Testing Strategy

### Unit Tests
- RouterConfig: Route registration and type inference
- BaseHandler: Request parsing and error handling
- ResponseUtils: Response format correctness
- APIClient: Request construction and error transformation
- DatabaseClient: Connection pool behavior (mocked Drizzle)

### Integration Tests
- AppLayout: Header, Sidebar, and MainContent rendering
- Error Boundary: Error catching and recovery flow
- Query hooks: API client integration with mock server
- Lambda handlers: Full request/response cycle with mocked database

### E2E Tests
- Navigation: Route transitions and back/forward buttons
- Layout: Responsive behavior across viewport sizes
- Error states: Error boundary display and recovery
- Loading states: Spinner visibility during async operations

### Performance
- Bundle size: Monitor chunk sizes stay under 250KB
- Time to Interactive: Target < 3s on 3G connection
- Lambda cold start: Target < 500ms (without VPC), < 2s (with VPC)

---

## Security Considerations

- **CORS**: API Gateway configured with explicit allowed origins (no wildcards in production)
- **Environment Variables**: Secrets via AWS Secrets Manager, not plaintext in SAM template
- **IAM**: Lambda roles scoped to specific resources, no wildcard permissions
- **VPC**: Database accessible only from Lambda security group
- **CSP**: Content Security Policy headers for frontend (future enhancement)

## Optional: Performance & Scalability

- **Code Splitting**: Route-based chunks reduce initial bundle size
- **Query Caching**: TanStack Query provides automatic cache management with configurable stale time
- **Lambda Sizing**: Start with 256MB memory, monitor and adjust based on execution metrics
- **Connection Pooling**: Single connection per Lambda; monitor for connection exhaustion

---

## Supporting References

### TypeScript Configuration

**Frontend** (`/frontend/tsconfig.json`):
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    
    "strict": true,
    "noImplicitAny": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@shared/*": ["../shared/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

**Backend** (`/backend/tsconfig.json`):
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "skipLibCheck": true,
    
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictPropertyInitialization": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    
    "outDir": "./dist",
    "rootDir": "./src",
    
    "baseUrl": ".",
    "paths": {
      "~/*": ["./src/*"],
      "@shared/*": ["../shared/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### Package Scripts

**Root** (`/package.json`):
```json
{
  "name": "reunitus-command-center",
  "version": "1.0.0",
  "private": true,
  "workspaces": ["frontend", "backend", "shared"],
  "scripts": {
    "dev": "concurrently \"yarn dev:frontend\" \"yarn dev:backend\"",
    "dev:frontend": "cd frontend && yarn dev",
    "dev:backend": "cd backend && yarn dev",
    "build": "yarn build:frontend && yarn build:backend",
    "build:frontend": "cd frontend && yarn build",
    "build:backend": "cd backend && yarn build",
    "test": "yarn test:frontend && yarn test:backend",
    "test:frontend": "cd frontend && yarn test",
    "test:backend": "cd backend && yarn test",
    "lint": "yarn lint:frontend && yarn lint:backend",
    "lint:frontend": "cd frontend && yarn lint",
    "lint:backend": "cd backend && yarn lint",
    "format": "prettier --write \"**/*.{ts,tsx,json,md}\"",
    "deploy": "cd infra && sam build && sam deploy"
  },
  "devDependencies": {
    "concurrently": "^8.2.2",
    "prettier": "^3.1.1"
  }
}
```

### Environment Variables

**Frontend** (`.env.example`):
```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3001

# Feature Flags (future)
VITE_ENABLE_AUTH=false
VITE_ENABLE_ANALYTICS=false

# Environment
VITE_ENV=development
```

**Backend** (`.env.example`):
```env
# AWS Configuration (local development)
AWS_REGION=us-east-1
AWS_PROFILE=default

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=reunitus_dev
DB_USER=admin
DB_PASSWORD=changeme

# Secrets Manager (production)
DB_SECRET_ARN=arn:aws:secretsmanager:us-east-1:123456789012:secret:db-credentials

# Feature Flags
ENABLE_AUTH=false
ENABLE_AUDIT_LOGGING=true

# Environment
NODE_ENV=development
LOG_LEVEL=debug
VERSION=1.0.0
```

### Directory Structure

**Complete Project Layout**:
```
reunitus-command-center/
├── .kiro/
│   ├── specs/
│   │   ├── application-setup/
│   │   │   ├── spec.json
│   │   │   ├── requirements.md
│   │   │   ├── design.md
│   │   │   ├── tasks.md
│   │   │   └── gap-analysis.md
│   │   ├── authentication/
│   │   ├── activity-model/
│   │   └── activity-queues/
│   ├── steering/
│   │   ├── product.md
│   │   ├── tech.md
│   │   └── structure.md
│   └── settings/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── AppLayout.tsx
│   │   │   │   ├── Header.tsx
│   │   │   │   └── Sidebar.tsx
│   │   │   ├── error/
│   │   │   │   ├── ErrorBoundary.tsx
│   │   │   │   └── LoadingSpinner.tsx
│   │   │   └── common/
│   │   ├── routes/
│   │   │   ├── index.tsx           # Route tree
│   │   │   ├── dashboard.tsx       # / route
│   │   │   ├── queues.tsx          # /queues route
│   │   │   ├── queue-work.tsx      # /queues/:type route
│   │   │   ├── escalations.tsx     # /escalations route
│   │   │   └── not-found.tsx       # 404 route
│   │   ├── lib/
│   │   │   ├── api-client.ts
│   │   │   ├── query-client.ts
│   │   │   └── theme.ts
│   │   ├── services/
│   │   │   └── health-service.ts
│   │   ├── hooks/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── .env.example
├── backend/
│   ├── src/
│   │   ├── functions/
│   │   │   └── health/
│   │   │       └── index.ts
│   │   ├── shared/
│   │   │   ├── base-handler.ts
│   │   │   └── response-utils.ts
│   │   ├── db/
│   │   │   ├── schema.ts
│   │   │   ├── client.ts
│   │   │   └── migrations/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── utils/
│   │   └── types/
│   ├── package.json
│   ├── tsconfig.json
│   ├── esbuild.config.js
│   └── .env.example
├── shared/
│   ├── types/
│   │   ├── api.ts
│   │   └── models.ts
│   ├── package.json
│   └── tsconfig.json
├── infra/
│   ├── template.yaml
│   ├── samconfig.toml
│   └── parameters/
│       ├── dev.json
│       ├── staging.json
│       └── prod.json
├── package.json (workspace root)
├── .gitignore
├── .prettierrc
├── .eslintrc.js
└── README.md
```

---

**End of Design Document**

**Next Steps**:
1. Review this design document for completeness and accuracy
2. Generate implementation tasks: `/kiro/spec-tasks application-setup -y`
3. Begin Phase 1 implementation: Project structure and build configuration

