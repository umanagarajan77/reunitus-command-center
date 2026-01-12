# Project Structure

## Organization Philosophy

**Feature-first architecture** with clear separation between frontend (React SPA) and backend (Lambda functions). Each feature specification in `.kiro/specs/` maps to implementation modules that encapsulate UI, API, and data access.

**Decoupled layers**: Frontend communicates with backend exclusively through API Gateway endpoints. Database access isolated to backend Lambda functions using Drizzle ORM.

## Directory Patterns

### Frontend Application (`/frontend/`)
**Location**: `/frontend/src/`  
**Purpose**: React SPA with components, routes, and state management  
**Pattern**:
```
/frontend/src/
  /components/   - Reusable UI components
  /features/     - Feature-specific modules (activity-queues, dashboard, etc.)
  /routes/       - TanStack Router route definitions
  /hooks/        - Custom React hooks
  /lib/          - Utilities and API clients
```

### Backend Functions (`/backend/`)
**Location**: `/backend/src/`  
**Purpose**: Lambda functions organized by domain  
**Pattern**:
```
/backend/src/
  /functions/    - Lambda handlers by feature
  /db/           - Drizzle schema and migrations
  /services/     - Business logic layer
  /middleware/   - Auth, validation, error handling
```

### Infrastructure (`/infrastructure/`)
**Location**: `/infrastructure/`  
**Purpose**: AWS CDK or SAM templates for deployment  
**Pattern**: CloudFormation/CDK definitions for Lambda, API Gateway, Aurora, Cognito

### Specifications (`/.kiro/specs/`)
**Location**: `.kiro/specs/[feature-name]/`  
**Purpose**: Requirements, design, and task tracking per feature  
**Example**: `activity-model/`, `authentication/`, `activity-queues/`

## Naming Conventions

- **React Components**: PascalCase (e.g., `ActivityQueue.tsx`, `GetNextButton.tsx`)
- **Lambda Functions**: kebab-case (e.g., `get-next-activity.ts`, `complete-activity.ts`)
- **Files**: Match primary export (component or function name)
- **Directories**: kebab-case (e.g., `activity-queues/`, `leadership-dashboard/`)

## Import Organization

```typescript
// External dependencies first
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

// Internal absolute imports (aliased)
import { ActivityQueue } from '@/components/ActivityQueue';
import { useAuth } from '@/hooks/useAuth';

// Relative imports for co-located files
import { ActivityCard } from './ActivityCard';
import type { Activity } from './types';
```

**Path Aliases**:
- `@/`: Maps to `/frontend/src/` (frontend)
- `~/`: Maps to `/backend/src/` (backend)

## Code Organization Principles

**Feature Modularity**: Each feature specification should result in self-contained modules. Example: `activity-queues` spec → frontend `/features/activity-queues/` + backend `/functions/activity-queues/`.

**Separation of Concerns**:
- Frontend: UI rendering, user interaction, client-side state
- Backend: Business logic, data persistence, integration with NetTracer
- Database: Schema definitions in Drizzle, migrations managed separately

**Shared Types**: TypeScript interfaces shared between frontend/backend live in each layer's `/types/` directory. Consider monorepo structure with shared package if types proliferate.

**Dependency Flow**: Frontend → API Gateway → Lambda → Database. No direct database access from frontend.

---
*Document patterns, not file trees. New files following patterns shouldn't require updates*

