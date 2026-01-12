# Technology Stack

## Architecture

Full-stack serverless architecture with decoupled frontend and backend.

- **Frontend**: Single Page Application (SPA) with client-side routing
- **Backend**: Serverless functions with managed relational database
- **Infrastructure**: AWS-native services for scalability and managed operations

## Core Technologies

- **Language**: TypeScript (frontend and backend)
- **Frontend Framework**: React 18+ with Vite
- **Backend Runtime**: AWS Lambda (Node.js 20+)
- **Database**: Amazon Aurora (MySQL-compatible)

## Key Libraries

### Frontend
- **Routing**: TanStack Router with type-safe route definitions
- **State Management**: React Context (primary) or Zustand (complex state)
- **Data Fetching**: TanStack Query for server state and caching
- **Styling**: Material UI (MUI) component library

### Backend
- **API**: AWS API Gateway with Lambda integration
- **ORM**: Drizzle ORM for Aurora connectivity
- **Auth**: Microsoft Entra ID (Azure AD) SSO integration

## Development Standards

### Type Safety
- TypeScript strict mode enabled
- No implicit `any` types
- Explicit return types on public functions

### Code Quality
- ESLint with React and TypeScript rules
- Prettier for consistent formatting
- Pre-commit hooks for linting

### Testing
- Vitest for frontend unit tests
- Jest for Lambda function tests
- Coverage target: 80%+ for critical paths

## Development Environment

### Required Tools
- Node.js 20+
- yarn (package manager)
- AWS CLI configured for deployment
- Docker (optional, for local Aurora simulation)

### Common Commands
```bash
# Dev: yarn dev
# Build: yarn build
# Test: yarn test
# Deploy: yarn deploy
```

## Key Technical Decisions

| Decision | Rationale |
|----------|-----------|
| Vite over CRA | Faster builds, ESM-native, better DX |
| Aurora over DynamoDB | Relational queries, ACID compliance needed |
| Lambda over containers | Cost efficiency, auto-scaling, simpler ops |
| TypeScript everywhere | Type safety across full stack |
| Microsoft Entra ID only | Enterprise SSO requirement (non-negotiable) |

## Hard Constraints

- **Authentication**: Microsoft Entra ID SSO only (no other methods)
- **Cloud**: AWS exclusively
- **Security**: Fully secure across auth, transport, storage, and access
- **Concurrency**: Must support ≥50 concurrent users
- **Data Retention**: Indefinite (no deletion), full audit trail required
- **Integration**: Must function against NetTracer Spirit testing environment

---
*Document standards and patterns, not every dependency*

