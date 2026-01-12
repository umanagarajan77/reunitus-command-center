# Implementation Tasks: Application Setup

**Feature**: `application-setup`  
**Version**: 1.0  
**Generated**: 2026-01-11  
**Status**: Ready for Implementation

---

## Summary

This document breaks down the Application Setup feature into **56 actionable tasks** organized into **8 implementation phases**. Tasks are prioritized and sequenced to enable incremental delivery and testing.

### Task Statistics

- **Total Tasks**: 56
- **P0 (Critical)**: 42 tasks
- **P1 (Important)**: 10 tasks
- **P2 (Nice-to-have)**: 4 tasks

### Implementation Phases

1. **Phase 1**: Foundation & Monorepo Setup (7 tasks)
2. **Phase 2**: Frontend Shell & UI Framework (12 tasks)
3. **Phase 3**: Client-Side Routing (6 tasks)
4. **Phase 4**: API Layer & State Management (6 tasks)
5. **Phase 5**: Backend Foundation (9 tasks)
6. **Phase 6**: Database Connectivity (6 tasks)
7. **Phase 7**: Infrastructure as Code (7 tasks)
8. **Phase 8**: Integration & Validation (3 tasks)

### Success Criteria Checklist

- [x] `yarn dev` starts frontend with hot reload
- [x] Backend health check Lambda responds via API Gateway
- [x] Infrastructure deploys to AWS dev environment
- [x] Frontend can call backend API successfully
- [x] All linting and build scripts execute without errors

---

## Phase 1: Foundation & Monorepo Setup

**Goal**: Establish project structure, tooling, and development environment.

### Task 1.1: Initialize Monorepo Structure

**ID**: `SETUP-001`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: None

**Description**: Create the root monorepo directory structure with workspace organization as defined in the design document.

**Implementation Steps**:
1. Create root directory structure:
   ```
   reunitus-command-center/
   ├── frontend/
   ├── backend/
   ├── shared/
   └── infra/
   ```
2. Initialize Git repository with `.gitignore`
3. Create `.gitignore` with patterns for:
   - `node_modules/`
   - `dist/`, `build/`, `.next/`
   - `.env`, `.env.local`
   - `.DS_Store`
   - `.aws-sam/`

**Acceptance Criteria**:
- [x] All four workspace directories exist
- [x] Git repository initialized with proper `.gitignore`
- [x] Directory structure matches design spec Section: Supporting References

**References**: Design Section "Directory Structure", Requirement 1.1

---

### Task 1.2: Configure Root Package.json with Workspaces

**ID**: `SETUP-002`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: SETUP-001

**Description**: Create root `package.json` with Yarn workspaces configuration and monorepo-level scripts.

**Implementation Steps**:
1. Create `/package.json` with:
   - `"private": true`
   - `"workspaces": ["frontend", "backend", "shared"]`
2. Add root-level scripts:
   - `dev`: Run frontend and backend concurrently
   - `build`: Build all workspaces
   - `test`: Run all tests
   - `lint`: Run linting across workspaces
   - `format`: Run Prettier on all files
   - `deploy`: Build and deploy infrastructure
3. Add devDependencies:
   - `concurrently@^8.2.2`
   - `prettier@^3.1.1`

**Acceptance Criteria**:
- [x] `package.json` exists at root with workspace configuration
- [x] All scripts defined as per design spec
- [x] `yarn install` succeeds without errors
- [x] Workspaces are recognized by Yarn

**References**: Design Section "Package Scripts", Requirement 1.9

---

### Task 1.3: Configure Prettier and ESLint

**ID**: `SETUP-003`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: SETUP-002

**Description**: Set up code formatting and linting with Prettier and ESLint configurations.

**Implementation Steps**:
1. Create `.prettierrc` at root:
   ```json
   {
     "semi": true,
     "trailingComma": "es5",
     "singleQuote": true,
     "printWidth": 100,
     "tabWidth": 2
   }
   ```
2. Create `.eslintrc.js` at root:
   - Extend `eslint:recommended`
   - Add TypeScript rules
   - Configure path alias resolution
3. Add `.prettierignore` and `.eslintignore` files
4. Install packages: `eslint`, `@typescript-eslint/parser`, `@typescript-eslint/eslint-plugin`, `eslint-plugin-react`, `eslint-plugin-react-hooks`

**Acceptance Criteria**:
- [x] `.prettierrc` and `.eslintrc.js` exist at root
- [x] `yarn format` formats all TypeScript files
- [x] `yarn lint` runs without configuration errors
- [x] Both frontend and backend can use these configurations

**References**: Requirement 1.5

---

### Task 1.4: Create Environment Variable Templates

**ID**: `SETUP-004`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: SETUP-001

**Description**: Create `.env.example` files for frontend and backend with documented variables.

**Implementation Steps**:
1. Create `/frontend/.env.example`:
   ```env
   VITE_API_BASE_URL=http://localhost:3001
   VITE_ENV=development
   VITE_ENABLE_AUTH=false
   ```
2. Create `/backend/.env.example`:
   ```env
   AWS_REGION=us-east-1
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=reunitus_dev
   DB_USER=admin
   DB_PASSWORD=changeme
   NODE_ENV=development
   LOG_LEVEL=debug
   VERSION=1.0.0
   ```
3. Document each variable with inline comments

**Acceptance Criteria**:
- [x] Both `.env.example` files exist with all required variables
- [x] Each variable includes descriptive comment
- [x] Files are committed to Git (not `.env` files)

**References**: Design Section "Environment Variables", Requirement 1.8

---

### Task 1.5: Initialize Frontend Workspace

**ID**: `SETUP-005`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: SETUP-002

**Description**: Initialize the frontend workspace with Vite, React, and TypeScript.

**Implementation Steps**:
1. Create `/frontend/package.json`:
   - Name: `@reunitus/frontend`
   - Dependencies: `react@^18.2.0`, `react-dom@^18.2.0`
   - DevDependencies: `vite@^6.0.0`, `@vitejs/plugin-react@^4.2.0`, `typescript@^5.3.0`
2. Create directory structure:
   ```
   frontend/
   ├── src/
   │   ├── components/
   │   ├── routes/
   │   ├── lib/
   │   ├── services/
   │   ├── hooks/
   │   ├── types/
   │   ├── App.tsx
   │   └── main.tsx
   ├── public/
   └── index.html
   ```
3. Create minimal `index.html` with root div
4. Add scripts: `dev`, `build`, `preview`, `lint`

**Acceptance Criteria**:
- [x] Frontend workspace structure matches design spec
- [x] `yarn install` in `/frontend/` succeeds
- [x] All subdirectories created

**References**: Design Section "Directory Structure", Requirement 1.1, 1.2

---

### Task 1.6: Configure Frontend TypeScript

**ID**: `SETUP-006`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: SETUP-005

**Description**: Configure TypeScript with strict mode, path aliases, and React support.

**Implementation Steps**:
1. Create `/frontend/tsconfig.json` with configuration from design spec:
   - `strict: true`, `noImplicitAny: true`
   - Path aliases: `@/*` → `./src/*`, `@shared/*` → `../shared/*`
   - React JSX configuration
   - ESNext module resolution
2. Create `/frontend/tsconfig.node.json` for Vite config
3. Verify path alias resolution

**Acceptance Criteria**:
- [x] `tsconfig.json` matches design specification exactly
- [x] TypeScript compiler accepts configuration
- [x] Path aliases resolve correctly in imports
- [x] No TypeScript errors on empty project

**References**: Design Section "TypeScript Configuration", Requirement 1.3, 1.4

---

### Task 1.7: Configure Vite Build Tool

**ID**: `SETUP-007`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: SETUP-006

**Description**: Set up Vite configuration with React plugin, path aliases, and optimization settings.

**Implementation Steps**:
1. Create `/frontend/vite.config.ts`:
   - Import `@vitejs/plugin-react`
   - Configure path alias resolution matching `tsconfig.json`
   - Set build output to `dist/`
   - Enable source maps for development
   - Configure environment variable prefix `VITE_`
2. Add build optimization:
   - Code splitting by route
   - Manual chunks for vendor code
   - Tree shaking enabled
3. Configure dev server:
   - Port: 5173 (default)
   - Open browser on start
   - Proxy API calls if needed

**Acceptance Criteria**:
- [x] `vite.config.ts` exists with all configurations
- [x] Path aliases work in imports
- [x] `yarn dev` starts dev server with HMR
- [x] `yarn build` produces optimized bundle
- [x] Environment variables accessible via `import.meta.env.VITE_*`

**References**: Requirement 1.2, 1.6, 1.7, 1.8

---

## Phase 2: Frontend Shell & UI Framework

**Goal**: Build React application shell with Material UI layout components.

### Task 2.1: Install Material UI Dependencies

**ID**: `UI-001`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: SETUP-005

**Description**: Install Material UI core library, icons, and required dependencies.

**Implementation Steps**:
1. Install packages:
   - `@mui/material@^6.0.0`
   - `@mui/icons-material@^6.0.0`
   - `@emotion/react@^11.11.0`
   - `@emotion/styled@^11.11.0`
2. Verify peer dependencies are satisfied

**Acceptance Criteria**:
- [x] All MUI packages installed successfully
- [x] No peer dependency warnings
- [x] Can import MUI components in TypeScript files

**References**: Design Section "Technology Stack", Requirement 3.6

---

### Task 2.2: Create Material UI Theme Configuration

**ID**: `UI-002`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: UI-001

**Description**: Define custom Material UI theme with Reunitus branding colors and typography.

**Implementation Steps**:
1. Create `/frontend/src/lib/theme.ts`
2. Define theme with `createTheme()`:
   - Primary color: Blue palette (to be refined with brand colors)
   - Secondary color: Gray palette
   - Typography: Roboto font family
   - Breakpoints: Default MUI breakpoints
   - Component overrides: AppBar elevation, Button border radius
3. Export theme object

**Acceptance Criteria**:
- [x] `theme.ts` exports valid MUI theme
- [x] Theme includes custom color palette
- [x] Theme configures typography
- [x] Theme can be passed to `ThemeProvider`

**References**: Design Section "Theme", Requirement 3.5

---

### Task 2.3: Create Main App Entry Point

**ID**: `UI-003`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: UI-002

**Description**: Create `main.tsx` and `App.tsx` with MUI ThemeProvider setup.

**Implementation Steps**:
1. Create `/frontend/src/main.tsx`:
   - Import React and ReactDOM
   - Import App component
   - Render to `#root` with StrictMode
2. Create `/frontend/src/App.tsx`:
   - Wrap with MUI `ThemeProvider` using custom theme
   - Wrap with `CssBaseline` for consistent styling
   - Placeholder content: "Reunitus Command Center"
3. Test app renders

**Acceptance Criteria**:
- [x] `yarn dev` starts app without errors
- [x] Browser displays placeholder content
- [x] MUI theme applies to components
- [x] No console errors

**References**: Requirement 3.6

---

### Task 2.4: Create Header Component

**ID**: `UI-004`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: UI-003

**Description**: Build persistent Header component with logo, title, and user placeholder.

**Implementation Steps**:
1. Create `/frontend/src/components/layout/Header.tsx`
2. Implement Header component:
   - MUI `AppBar` with `position="static"`
   - `Toolbar` with 64px height
   - Left side: App title "Reunitus Command Center"
   - Right side: Placeholder user chip "User (Auth Pending)"
   - Mobile: Include menu icon button (IconButton with MenuIcon)
3. Define `HeaderProps` interface:
   ```typescript
   interface HeaderProps {
     onMenuClick?: () => void; // Mobile menu toggle
   }
   ```
4. Apply consistent spacing and colors from theme

**Acceptance Criteria**:
- [x] Header renders with AppBar and Toolbar
- [x] App title displays on left side
- [x] User placeholder displays on right side
- [x] Menu icon visible only on mobile breakpoints
- [x] Component is fully typed with TypeScript
- [x] Matches design specification in Section "Header"

**References**: Design Section "Header", Requirement 3.1

---

### Task 2.5: Create Sidebar Component

**ID**: `UI-005`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: UI-003

**Description**: Build navigation Sidebar component with placeholder menu items.

**Implementation Steps**:
1. Create `/frontend/src/components/layout/Sidebar.tsx`
2. Define navigation items array:
   ```typescript
   const navItems = [
     { label: 'Dashboard', path: '/', icon: <DashboardIcon /> },
     { label: 'Activity Queues', path: '/queues', icon: <ListIcon /> },
     { label: 'Escalations', path: '/escalations', icon: <WarningIcon /> },
   ];
   ```
3. Implement Sidebar with MUI components:
   - `List` component for navigation items
   - `ListItemButton` for each nav item
   - Icons from `@mui/icons-material`
4. Define `SidebarProps`:
   ```typescript
   interface SidebarProps {
     onNavigate?: () => void; // Called after navigation
   }
   ```
5. Add click handlers (routing integration in later task)

**Acceptance Criteria**:
- [x] Sidebar renders list of navigation items
- [x] Each item shows icon and label
- [x] Items have hover states
- [x] Component accepts `onNavigate` callback prop
- [x] Matches design specification in Section "Sidebar"

**References**: Design Section "Sidebar", Requirement 3.2

---

### Task 2.6: Create AppLayout Component

**ID**: `UI-006`  
**Priority**: P0  
**Complexity**: Complex  
**Dependencies**: UI-004, UI-005

**Description**: Build responsive AppLayout component integrating Header, Sidebar, and content area.

**Implementation Steps**:
1. Create `/frontend/src/components/layout/AppLayout.tsx`
2. Implement responsive layout:
   - Desktop (≥md): Permanent drawer (240px), Header, content area
   - Mobile (<md): Temporary drawer (280px overlay), Header with menu button
3. State management:
   - `sidebarOpen` state for mobile drawer
   - `isMobile` computed from `useMediaQuery(theme.breakpoints.down('md'))`
4. Layout structure:
   - MUI `Box` for root container
   - Header at top
   - Drawer (permanent/temporary based on breakpoint)
   - Main content area with padding
5. Implement drawer toggle logic
6. Add Outlet placeholder for router content

**Acceptance Criteria**:
- [x] Desktop: Sidebar visible as permanent drawer
- [x] Mobile: Sidebar hidden, opens on menu button click
- [x] Sidebar closes after navigation on mobile
- [x] Layout uses MUI breakpoints correctly
- [x] Content area has proper spacing
- [x] Matches design specification in Section "AppLayout"

**References**: Design Section "AppLayout", Requirement 3.1-3.4

---

### Task 2.7: Create LoadingSpinner Component

**ID**: `UI-007`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: UI-001

**Description**: Create reusable loading indicator component with size variants.

**Implementation Steps**:
1. Create `/frontend/src/components/common/LoadingSpinner.tsx`
2. Implement component:
   - Use MUI `CircularProgress`
   - Support size variants: `small`, `medium`, `large`
   - Support centered layout option
3. Define props interface:
   ```typescript
   interface LoadingSpinnerProps {
     size?: 'small' | 'medium' | 'large';
     centered?: boolean;
   }
   ```
4. Add centered container with flexbox when `centered={true}`

**Acceptance Criteria**:
- [x] Component renders MUI CircularProgress
- [x] Size prop changes spinner size
- [x] Centered prop centers spinner on page
- [x] Component is reusable across app
- [x] TypeScript types are correct

**References**: Design Section "LoadingSpinner", Requirement 5.1

---

### Task 2.8: Create ErrorBoundary Component

**ID**: `UI-008`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: UI-001

**Description**: Implement React Error Boundary for catching component errors.

**Implementation Steps**:
1. Create `/frontend/src/components/error/ErrorBoundary.tsx`
2. Implement as class component:
   - Extend `React.Component`
   - Implement `componentDidCatch(error, errorInfo)`
   - Implement `static getDerivedStateFromError(error)`
3. State interface:
   ```typescript
   interface ErrorBoundaryState {
     hasError: boolean;
     error: Error | null;
   }
   ```
4. Fallback UI:
   - MUI `Alert` with severity="error"
   - Error message (user-friendly)
   - "Retry" button to reset boundary
   - "Go to Dashboard" link for navigation
5. Log errors to console in development

**Acceptance Criteria**:
- [x] Catches errors from child components
- [x] Displays user-friendly error message
- [x] Retry button resets error state
- [x] Doesn't display stack traces in production
- [x] Logs errors appropriately
- [x] Matches design specification in Section "ErrorBoundary"

**References**: Design Section "ErrorBoundary", Requirement 5.2, 5.3, 5.5

---

### Task 2.9: Create NotFoundPage Component

**ID**: `UI-009`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: UI-001

**Description**: Build 404 Not Found page with navigation options.

**Implementation Steps**:
1. Create `/frontend/src/routes/not-found.tsx`
2. Implement NotFoundPage:
   - MUI `Container` with centered content
   - Typography variant="h1": "404"
   - Typography variant="h5": "Page Not Found"
   - Description text with helpful message
   - MUI `Button` to navigate to Dashboard
3. Style with vertical centering and spacing

**Acceptance Criteria**:
- [x] Page displays 404 error message
- [x] Includes navigation button to Dashboard
- [x] Visually centered on viewport
- [x] Uses MUI components consistently
- [x] Matches design expectations

**References**: Design Section "NotFoundPage", Requirement 2.4

---

### Task 2.10: Create Placeholder Dashboard Page

**ID**: `UI-010`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: UI-001

**Description**: Create placeholder Dashboard page for `/` route.

**Implementation Steps**:
1. Create `/frontend/src/routes/dashboard.tsx`
2. Implement Dashboard component:
   - MUI `Container`
   - Typography variant="h4": "Dashboard"
   - Placeholder text: "Dashboard content coming soon"
   - Card with basic stats placeholder
3. Export as default component

**Acceptance Criteria**:
- [x] Component renders without errors
- [x] Displays placeholder content
- [x] Uses MUI components
- [x] Ready for routing integration

**References**: Requirement 2.5

---

### Task 2.11: Create Placeholder Queues Page

**ID**: `UI-011`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: UI-001

**Description**: Create placeholder Activity Queues page for `/queues` route.

**Implementation Steps**:
1. Create `/frontend/src/routes/queues.tsx`
2. Implement Queues component:
   - MUI `Container`
   - Typography variant="h4": "Activity Queues"
   - Placeholder text: "Queue selection coming soon"
   - Grid of placeholder cards for queue types
3. Export as default component

**Acceptance Criteria**:
- [x] Component renders without errors
- [x] Displays placeholder content
- [x] Shows queue type cards
- [x] Ready for routing integration

**References**: Requirement 2.5

---

### Task 2.12: Create Placeholder Escalations Page

**ID**: `UI-012`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: UI-001

**Description**: Create placeholder Escalations page for `/escalations` route.

**Implementation Steps**:
1. Create `/frontend/src/routes/escalations.tsx`
2. Implement Escalations component:
   - MUI `Container`
   - Typography variant="h4": "Escalations"
   - Placeholder text: "Escalation queue coming soon"
   - Empty state illustration or icon
3. Export as default component

**Acceptance Criteria**:
- [x] Component renders without errors
- [x] Displays placeholder content
- [x] Uses MUI components
- [x] Ready for routing integration

**References**: Requirement 2.5

---

## Phase 3: Client-Side Routing

**Goal**: Implement type-safe routing with TanStack Router.

### Task 3.1: Install TanStack Router

**ID**: `ROUTE-001`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: SETUP-005

**Description**: Install TanStack Router and required dependencies.

**Implementation Steps**:
1. Install packages:
   - `@tanstack/react-router@^1.0.0`
   - `@tanstack/router-devtools@^1.0.0` (dev dependency)
2. Verify installation with TypeScript

**Acceptance Criteria**:
- [x] TanStack Router packages installed
- [x] No peer dependency conflicts
- [x] Can import Router components

**References**: Design Section "Technology Stack", Requirement 2.1

---

### Task 3.2: Configure Router Instance

**ID**: `ROUTE-002`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: ROUTE-001, UI-006

**Description**: Set up TanStack Router with route tree and layout integration.

**Implementation Steps**:
1. Create `/frontend/src/routes/index.tsx` as route tree root
2. Configure router:
   ```typescript
   import { createRouter, createRootRoute } from '@tanstack/react-router';
   import AppLayout from '@/components/layout/AppLayout';
   
   const rootRoute = createRootRoute({
     component: AppLayout,
   });
   ```
3. Define route tree structure for all pages
4. Create router instance with route tree
5. Export configured router

**Acceptance Criteria**:
- [x] Router instance created successfully
- [x] Root route uses AppLayout
- [x] Route tree structure defined
- [x] Router exports for App integration

**References**: Design Section "Router Config", Requirement 2.1

---

### Task 3.3: Define Application Routes

**ID**: `ROUTE-003`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: ROUTE-002, UI-010, UI-011, UI-012, UI-009

**Description**: Define all primary application routes with TanStack Router.

**Implementation Steps**:
1. Create route definitions:
   - `/` → Dashboard page
   - `/queues` → Queues page
   - `/queues/:queueType` → Queue work page (placeholder)
   - `/escalations` → Escalations page
2. Configure 404 route with NotFoundPage
3. Define route types for type-safe navigation
4. Add lazy loading for route components

**Acceptance Criteria**:
- [x] All routes defined as per requirements
- [x] Route parameters typed correctly
- [x] 404 route configured
- [x] Route components load correctly
- [x] Navigation works between all routes

**References**: Design Section "Router Config", Requirement 2.5

---

### Task 3.4: Integrate Router with App Component

**ID**: `ROUTE-004`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: ROUTE-003, UI-003

**Description**: Add Router provider to App.tsx and integrate with MUI theme.

**Implementation Steps**:
1. Update `/frontend/src/App.tsx`:
   - Import router instance
   - Wrap app with `RouterProvider`
   - Maintain ThemeProvider wrapping
   - Add Router DevTools in development
2. Provider order: ThemeProvider → RouterProvider → CssBaseline
3. Test navigation renders correctly

**Acceptance Criteria**:
- [x] RouterProvider integrated in App.tsx
- [x] Router renders inside ThemeProvider
- [x] DevTools available in development
- [x] Routes render without errors
- [x] Browser navigation works

**References**: Requirement 2.1

---

### Task 3.5: Implement Active Route Highlighting

**ID**: `ROUTE-005`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: ROUTE-004, UI-005

**Description**: Update Sidebar component to highlight active navigation item.

**Implementation Steps**:
1. Update `/frontend/src/components/layout/Sidebar.tsx`:
   - Import `useLocation` from TanStack Router
   - Get current pathname
   - Compare with nav item paths
   - Apply `selected={true}` on matching ListItemButton
2. Add active styling:
   - Primary color background
   - Bold text
   - Icon color change
3. Test highlighting on route changes

**Acceptance Criteria**:
- [x] Active nav item visually highlighted
- [x] Highlighting updates on navigation
- [x] Uses MUI selected state
- [x] Works for all defined routes
- [x] Matches design specification

**References**: Design Section "Sidebar", Requirement 2.2, 2.3

---

### Task 3.6: Implement Sidebar Navigation Links

**ID**: `ROUTE-006`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: ROUTE-005

**Description**: Connect Sidebar nav items to TanStack Router navigation.

**Implementation Steps**:
1. Update Sidebar component:
   - Import `Link` from TanStack Router
   - Wrap ListItemButton with Link component
   - Set `to` prop to nav item path
   - Call `onNavigate()` callback after click
2. Implement mobile drawer close on navigation:
   - AppLayout passes close handler to Sidebar
   - Sidebar calls handler after Link click
3. Test navigation from sidebar

**Acceptance Criteria**:
- [x] Clicking nav items navigates correctly
- [x] Mobile drawer closes after navigation
- [x] Browser back/forward buttons work
- [x] No full page reloads on navigation
- [x] URLs update correctly

**References**: Design Section "Sidebar", Requirement 2.2, 2.6

---

## Phase 4: API Layer & State Management

**Goal**: Set up API client and TanStack Query for server state management.

### Task 4.1: Install API Dependencies

**ID**: `API-001`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: SETUP-005

**Description**: Install Axios and TanStack Query libraries.

**Implementation Steps**:
1. Install packages:
   - `@tanstack/react-query@^5.0.0`
   - `@tanstack/react-query-devtools@^5.0.0` (dev)
   - `axios@^1.6.0`
2. Verify TypeScript types are included

**Acceptance Criteria**:
- [x] All packages installed successfully
- [x] Can import Query and Axios in TypeScript
- [x] No version conflicts

**References**: Design Section "Technology Stack", Requirement 4.1, 4.2

---

### Task 4.2: Create API Client

**ID**: `API-002`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: API-001

**Description**: Implement centralized Axios API client with configuration.

**Implementation Steps**:
1. Create `/frontend/src/lib/api-client.ts`
2. Create Axios instance:
   ```typescript
   const apiClient = axios.create({
     baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001',
     timeout: 10000,
     headers: {
       'Content-Type': 'application/json',
     },
   });
   ```
3. Add request interceptor:
   - Placeholder for auth token injection
   - Log requests in development
4. Add response interceptor:
   - Transform errors to ApiError format
   - Extract error messages
5. Define TypeScript interfaces:
   ```typescript
   interface ApiResponse<T> {
     data: T;
     status: number;
   }
   
   interface ApiError {
     message: string;
     status?: number;
     code?: string;
   }
   ```

**Acceptance Criteria**:
- [x] API client configured with base URL
- [x] Timeout set to 10 seconds
- [x] Interceptors handle requests/responses
- [x] Error transformation works correctly
- [x] TypeScript types defined
- [x] Matches design specification in Section "API Client"

**References**: Design Section "API Client", Requirement 4.1, 4.5

---

### Task 4.3: Configure TanStack Query Client

**ID**: `API-003`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: API-001

**Description**: Set up TanStack Query with caching and refetch strategies.

**Implementation Steps**:
1. Create `/frontend/src/lib/query-client.ts`
2. Configure QueryClient:
   ```typescript
   const queryClient = new QueryClient({
     defaultOptions: {
       queries: {
         staleTime: 5 * 60 * 1000,      // 5 minutes
         cacheTime: 10 * 60 * 1000,     // 10 minutes
         retry: 1,
         refetchOnWindowFocus: false,
       },
       mutations: {
         retry: 0,
       },
     },
   });
   ```
3. Export queryClient instance

**Acceptance Criteria**:
- [x] QueryClient configured with design specifications
- [x] Stale time: 5 minutes
- [x] Cache time: 10 minutes
- [x] Retry: 1 for queries, 0 for mutations
- [x] Refetch on focus disabled
- [x] Matches design specification in Section "QueryClient Configuration"

**References**: Design Section "QueryClient Configuration", Requirement 4.2

---

### Task 4.4: Integrate Query Provider

**ID**: `API-004`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: API-003, ROUTE-004

**Description**: Add QueryClientProvider to App component.

**Implementation Steps**:
1. Update `/frontend/src/App.tsx`:
   - Import queryClient and QueryClientProvider
   - Wrap RouterProvider with QueryClientProvider
   - Add ReactQueryDevtools in development
2. Provider order: ThemeProvider → QueryClientProvider → RouterProvider
3. Test queries can be used in components

**Acceptance Criteria**:
- [x] QueryClientProvider wraps app correctly
- [x] DevTools available in development
- [x] useQuery hooks work in components
- [x] No provider errors in console

**References**: Requirement 4.2

---

### Task 4.5: Create Health Check Service

**ID**: `API-005`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: API-002

**Description**: Implement health check API service and query hook.

**Implementation Steps**:
1. Create `/frontend/src/services/health-service.ts`
2. Define health check response type:
   ```typescript
   interface HealthResponse {
     status: 'ok' | 'error';
     timestamp: string;
     service: string;
     version: string;
   }
   ```
3. Create query hook:
   ```typescript
   export const useHealthCheck = () => {
     return useQuery({
       queryKey: ['health'],
       queryFn: async () => {
         const response = await apiClient.get<HealthResponse>('/health');
         return response.data;
       },
     });
   };
   ```

**Acceptance Criteria**:
- [x] HealthResponse type matches backend contract
- [x] useHealthCheck hook defined
- [x] Hook can be used in components
- [x] TypeScript types correct
- [x] Matches design specification

**References**: Design Section "QueryClient Configuration", Requirement 4.3

---

### Task 4.6: Create Services Directory Structure

**ID**: `API-006`  
**Priority**: P1  
**Complexity**: Simple  
**Dependencies**: API-005

**Description**: Establish services directory organization pattern.

**Implementation Steps**:
1. Create `/frontend/src/services/` directory
2. Move `health-service.ts` into services
3. Create `index.ts` to export all services
4. Document service pattern in README or comments:
   - One file per domain/feature
   - Export query hooks and mutation hooks
   - Co-locate related types

**Acceptance Criteria**:
- [x] Services directory organized
- [x] health-service in place
- [x] Index file exports services
- [x] Pattern documented for future services

**References**: Requirement 4.4

---

## Phase 5: Backend Foundation

**Goal**: Set up backend Lambda function framework and handlers.

### Task 5.1: Initialize Backend Workspace

**ID**: `BE-001`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: SETUP-002

**Description**: Initialize backend workspace with Node.js and TypeScript.

**Implementation Steps**:
1. Create `/backend/package.json`:
   - Name: `@reunitus/backend`
   - Type: `commonjs`
   - Dependencies: `@types/aws-lambda`, `@types/node`
   - DevDependencies: `typescript@^5.3.0`, `esbuild@^0.19.0`
2. Create directory structure:
   ```
   backend/
   ├── src/
   │   ├── functions/
   │   ├── shared/
   │   ├── db/
   │   ├── services/
   │   └── utils/
   └── dist/
   ```
3. Add scripts: `build`, `test`, `lint`

**Acceptance Criteria**:
- [x] Backend workspace initialized
- [x] Directory structure matches design
- [x] `yarn install` succeeds in backend
- [x] All subdirectories created

**References**: Design Section "Directory Structure", Requirement 6.1, 6.3

---

### Task 5.2: Configure Backend TypeScript

**ID**: `BE-002`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: BE-001

**Description**: Set up TypeScript configuration for Node.js Lambda environment.

**Implementation Steps**:
1. Create `/backend/tsconfig.json` with configuration from design:
   - Target: ES2022
   - Module: CommonJS
   - Strict mode enabled
   - Path aliases: `~/*` → `./src/*`, `@shared/*` → `../shared/*`
   - Output to `dist/`
2. Verify configuration compiles correctly

**Acceptance Criteria**:
- [x] `tsconfig.json` matches design specification
- [x] TypeScript compiler accepts config
- [x] Path aliases resolve correctly
- [x] Strict mode enabled
- [x] Matches design in Section "TypeScript Configuration"

**References**: Design Section "TypeScript Configuration", Requirement 6.2

---

### Task 5.3: Configure esbuild Bundler

**ID**: `BE-003`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: BE-002

**Description**: Set up esbuild for Lambda function bundling.

**Implementation Steps**:
1. Create `/backend/esbuild.config.js`:
   - Entry points: Each Lambda function
   - Output: `dist/functions/`
   - Bundle: true
   - Minify: true (production)
   - Sourcemap: true (development)
   - Platform: node
   - Target: node20
   - External: `aws-sdk`, `@aws-sdk/*`
2. Update `build` script to run esbuild
3. Test build produces Lambda-compatible bundles

**Acceptance Criteria**:
- [x] esbuild config bundles functions correctly
- [x] Output in `dist/functions/` directory
- [x] Bundle size optimized (tree-shaking works)
- [x] aws-sdk marked as external
- [x] Build script succeeds

**References**: Requirement 6.4

---

### Task 5.4: Create Response Utilities

**ID**: `BE-004`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: BE-002

**Description**: Implement API Gateway response helper functions.

**Implementation Steps**:
1. Create `/backend/src/shared/response-utils.ts`
2. Implement functions per design:
   - `createSuccessResponse<T>(data: T, statusCode?: number)`
   - `createErrorResponse(error: unknown, statusCode?: number)`
   - `createValidationErrorResponse(message: string, fields?: Record<string, string>)`
3. Include CORS headers in all responses
4. Define TypeScript types for responses
5. Add JSDoc comments

**Acceptance Criteria**:
- [x] All response utility functions implemented
- [x] CORS headers included
- [x] TypeScript types defined
- [x] Functions match design specification exactly
- [x] Matches design in Section "Response Utilities"

**References**: Design Section "Response Utilities", Requirement 7.3

---

### Task 5.5: Create Base Lambda Handler

**ID**: `BE-005`  
**Priority**: P0  
**Complexity**: Complex  
**Dependencies**: BE-004

**Description**: Implement standardized Lambda handler wrapper with error handling.

**Implementation Steps**:
1. Create `/backend/src/shared/base-handler.ts`
2. Implement `createHandler` function per design:
   - Parse API Gateway event
   - Parse request body if present
   - Execute handler function
   - Catch errors and format responses
   - Log request ID and execution context
3. Define TypeScript interfaces:
   ```typescript
   interface HandlerOptions {
     parseBody?: boolean;
     requireAuth?: boolean; // Future
   }
   
   type HandlerFunction<TBody, TResponse> = (
     event: APIGatewayProxyEventV2,
     body: TBody,
     context: Context
   ) => Promise<TResponse>;
   ```
4. Add comprehensive error handling

**Acceptance Criteria**:
- [x] createHandler wrapper implemented
- [x] Parses API Gateway events correctly
- [x] Catches and formats errors
- [x] Logs request context
- [x] TypeScript types match design
- [x] Matches design in Section "Base Lambda Handler"

**References**: Design Section "Base Lambda Handler", Requirement 7.1, 7.2, 7.4

---

### Task 5.6: Create Health Check Lambda

**ID**: `BE-006`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: BE-005

**Description**: Implement health check Lambda function.

**Implementation Steps**:
1. Create `/backend/src/functions/health/index.ts`
2. Implement handler using `createHandler`:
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
3. Define HealthResponse type in shared types
4. Add unit test

**Acceptance Criteria**:
- [x] Health check Lambda implemented
- [x] Uses createHandler wrapper
- [x] Returns correct response format
- [x] Response matches frontend HealthResponse type
- [x] Matches design in Section "Health Check Handler"

**References**: Design Section "Health Check Handler", Requirement 7.5

---

### Task 5.7: Create Backend Build Script

**ID**: `BE-007`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: BE-003, BE-006

**Description**: Set up build script that compiles and bundles all Lambda functions.

**Implementation Steps**:
1. Update `/backend/package.json` build script:
   - Run TypeScript compilation
   - Run esbuild bundling
   - Copy package.json to dist (if needed)
2. Configure esbuild to bundle health function
3. Test build produces deployable artifacts
4. Verify bundle sizes are reasonable (<1MB per function)

**Acceptance Criteria**:
- [x] `yarn build` compiles TypeScript successfully
- [x] All Lambda functions bundled to dist/
- [x] Bundle sizes optimized
- [x] Build script runs without errors
- [x] Output ready for SAM deployment

**References**: Requirement 6.3, 6.4

---

### Task 5.8: Configure Backend Environment Variables

**ID**: `BE-008`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: BE-001, SETUP-004

**Description**: Set up environment variable loading for local development.

**Implementation Steps**:
1. Install `dotenv` package
2. Create environment variable loader in shared utils
3. Load variables at Lambda cold start
4. Document required variables in `.env.example`
5. Add validation for required variables

**Acceptance Criteria**:
- [x] Environment variables load correctly
- [x] Missing required vars throw errors
- [x] `.env.example` documents all variables
- [x] Works in local and deployed environments

**References**: Requirement 6.6

---

### Task 5.9: Add Backend Linting

**ID**: `BE-009`  
**Priority**: P1  
**Complexity**: Simple  
**Dependencies**: BE-001, SETUP-003

**Description**: Configure ESLint for backend code.

**Implementation Steps**:
1. Create `/backend/.eslintrc.js`:
   - Extend root ESLint config
   - Add Node.js environment
   - Configure TypeScript parser
2. Update lint script to run ESLint
3. Fix any linting errors in existing code
4. Test `yarn lint` succeeds

**Acceptance Criteria**:
- [x] ESLint configured for backend
- [x] Lint script runs successfully
- [x] No linting errors in backend code
- [x] Consistent with frontend linting

**References**: Requirement 6.5

---

## Phase 6: Database Connectivity

**Goal**: Set up Drizzle ORM and Aurora connectivity foundation.

### Task 6.1: Install Drizzle ORM Dependencies

**ID**: `DB-001`  
**Priority**: P1  
**Complexity**: Simple  
**Dependencies**: BE-001

**Description**: Install Drizzle ORM and MySQL client libraries.

**Implementation Steps**:
1. Install packages in backend:
   - `drizzle-orm@^0.38.0`
   - `mysql2@^3.6.0`
   - `drizzle-kit@^0.38.0` (dev dependency)
2. Verify TypeScript types available

**Acceptance Criteria**:
- [x] Drizzle ORM packages installed
- [x] MySQL2 client installed
- [x] Can import Drizzle in TypeScript
- [x] No version conflicts

**References**: Design Section "Technology Stack", Requirement 9.1

---

### Task 6.2: Create Database Schema File

**ID**: `DB-002`  
**Priority**: P1  
**Complexity**: Simple  
**Dependencies**: DB-001

**Description**: Create Drizzle schema file with placeholder structure.

**Implementation Steps**:
1. Create `/backend/src/db/schema.ts`
2. Import Drizzle MySQL core utilities
3. Add placeholder schema comments:
   ```typescript
   // Placeholder for future Activity model
   // export const activities = mysqlTable('activities', {
   //   id: varchar('id', { length: 36 }).primaryKey(),
   //   type: varchar('type', { length: 50 }).notNull(),
   //   status: varchar('status', { length: 20 }).notNull(),
   //   createdAt: timestamp('created_at').defaultNow(),
   // });
   ```
4. Export schema object

**Acceptance Criteria**:
- [x] Schema file created with Drizzle imports
- [x] Placeholder comments for future tables
- [x] File compiles without errors
- [x] Matches design in Section "Physical Data Model"

**References**: Design Section "Physical Data Model", Requirement 9.2

---

### Task 6.3: Create Database Client

**ID**: `DB-003`  
**Priority**: P1  
**Complexity**: Complex  
**Dependencies**: DB-002

**Description**: Implement database client with connection pooling for Lambda.

**Implementation Steps**:
1. Create `/backend/src/db/client.ts`
2. Implement `getDbClient()` function per design:
   - Singleton pattern (reuse connection across invocations)
   - Create MySQL connection pool with 1 connection
   - Initialize Drizzle with pool
   - Load config from environment variables
3. Implement `loadDbConfig()`:
   - Priority: Environment variables > Secrets Manager
   - Validate required fields
4. Configure pool settings:
   - connectionLimit: 1
   - waitForConnections: true
   - queueLimit: 0

**Acceptance Criteria**:
- [x] Database client implemented with singleton pattern
- [x] Connection pool configured for Lambda
- [x] Config loads from environment variables
- [x] Error handling for missing config
- [x] Matches design in Section "Database Client"

**References**: Design Section "Database Client", Requirement 9.4, 9.5

---

### Task 6.4: Add Secrets Manager Support (Placeholder)

**ID**: `DB-004`  
**Priority**: P2  
**Complexity**: Medium  
**Dependencies**: DB-003

**Description**: Add AWS Secrets Manager support for database credentials.

**Implementation Steps**:
1. Install `@aws-sdk/client-secrets-manager`
2. Update `loadDbConfig()` to check Secrets Manager:
   - If `DB_SECRET_ARN` env var exists, fetch from Secrets Manager
   - Parse JSON response for credentials
   - Fall back to environment variables
3. Add error handling and retry logic
4. Document Secrets Manager JSON format

**Acceptance Criteria**:
- [x] Secrets Manager client configured
- [x] Config loads from Secrets Manager when ARN provided
- [x] Falls back to environment variables
- [x] Error handling for failed secret retrieval
- [x] JSON format documented

**References**: Design Section "Database Client", Requirement 9.5

---

### Task 6.5: Configure Drizzle Kit

**ID**: `DB-005`  
**Priority**: P2  
**Complexity**: Simple  
**Dependencies**: DB-001

**Description**: Set up Drizzle Kit for future schema migrations.

**Implementation Steps**:
1. Create `/backend/drizzle.config.ts`:
   - Configure schema path
   - Configure output directory for migrations
   - Set MySQL dialect
2. Add migration scripts to package.json:
   - `drizzle:generate` - Generate migrations
   - `drizzle:push` - Push schema to database
   - `drizzle:studio` - Open Drizzle Studio
3. Create `/backend/src/db/migrations/` directory

**Acceptance Criteria**:
- [x] drizzle.config.ts created and configured
- [x] Migration scripts added to package.json
- [x] Migrations directory created
- [x] Configuration matches MySQL settings

**References**: Requirement 9.2

---

### Task 6.6: Document Database Setup

**ID**: `DB-006`  
**Priority**: P2  
**Complexity**: Simple  
**Dependencies**: DB-003, DB-005

**Description**: Create documentation for local database setup.

**Implementation Steps**:
1. Create `/backend/docs/database-setup.md`
2. Document local MySQL setup:
   - Docker Compose configuration
   - Manual MySQL installation steps
   - Database creation commands
3. Document environment variables
4. Document Secrets Manager setup for production
5. Add troubleshooting section

**Acceptance Criteria**:
- [x] Database setup documentation created
- [x] Local setup steps clear and complete
- [x] Production setup documented
- [x] Troubleshooting guide included

**References**: Requirement 9.1, 9.5

---

## Phase 7: Infrastructure as Code

**Goal**: Define AWS infrastructure with SAM templates.

### Task 7.1: Initialize Infrastructure Directory

**ID**: `INFRA-001`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: SETUP-001

**Description**: Set up infrastructure directory structure.

**Implementation Steps**:
1. Create `/infra/` directory
2. Create subdirectories:
   - `/infra/parameters/` - Parameter files per environment
3. Create placeholder files:
   - `template.yaml` - Main SAM template
   - `samconfig.toml` - SAM CLI configuration
4. Install AWS SAM CLI (documented in README)

**Acceptance Criteria**:
- [x] Infrastructure directory structure created
- [x] Placeholder files in place
- [x] Parameters directory created
- [x] SAM CLI installation documented

**References**: Design Section "Directory Structure", Requirement 8.1

---

### Task 7.2: Create SAM Template Foundation

**ID**: `INFRA-002`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: INFRA-001

**Description**: Create base SAM template with parameters and globals.

**Implementation Steps**:
1. Create `/infra/template.yaml`:
   - AWSTemplateFormatVersion: 2010-09-09
   - Transform: AWS::Serverless-2016-10-31
   - Description: Reunitus Command Center Infrastructure
2. Define Parameters:
   - Environment (dev/staging/prod)
   - CorsOrigin (default: *)
3. Define Globals:
   - Function runtime: nodejs20.x
   - Function timeout: 30
   - Function memory: 256
   - Environment variables: NODE_ENV, LOG_LEVEL

**Acceptance Criteria**:
- [x] SAM template created with proper format
- [x] Parameters defined as per design
- [x] Globals configure default function settings
- [x] Template validates with `sam validate`
- [x] Matches design in Section "SAM Template"

**References**: Design Section "SAM Template", Requirement 8.1, 8.3, 8.4

---

### Task 7.3: Define API Gateway Resource

**ID**: `INFRA-003`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: INFRA-002

**Description**: Configure API Gateway HTTP API with CORS.

**Implementation Steps**:
1. Add HttpApi resource to SAM template:
   - Type: AWS::Serverless::HttpApi
   - StageName: Reference Environment parameter
2. Configure CORS:
   - AllowOrigins: Reference CorsOrigin parameter
   - AllowHeaders: Content-Type, Authorization
   - AllowMethods: GET, POST, PUT, DELETE, OPTIONS
   - AllowCredentials: true
3. Add API Gateway endpoint output

**Acceptance Criteria**:
- [x] HttpApi resource defined correctly
- [x] CORS configuration matches requirements
- [x] Stage name uses environment parameter
- [x] Endpoint URL exported in outputs
- [x] Matches design specification

**References**: Design Section "SAM Template", Requirement 8.2, 8.5

---

### Task 7.4: Define Health Check Lambda Resource

**ID**: `INFRA-004`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: INFRA-003, BE-006

**Description**: Add Health Check Lambda function to SAM template.

**Implementation Steps**:
1. Add HealthFunction resource:
   - Type: AWS::Serverless::Function
   - FunctionName: `${AWS::StackName}-health`
   - CodeUri: `../backend/dist/functions/health/`
   - Handler: `index.handler`
2. Configure API Gateway event:
   - Type: HttpApi
   - Path: /health
   - Method: GET
3. Add IAM policies:
   - CloudWatch Logs permissions
4. Add function ARN to outputs

**Acceptance Criteria**:
- [x] HealthFunction resource defined
- [x] CodeUri points to built function
- [x] API Gateway event configured
- [x] IAM permissions included
- [x] Template validates successfully
- [x] Matches design specification

**References**: Design Section "SAM Template", Requirement 8.3, 8.6

---

### Task 7.5: Create SAM Configuration File

**ID**: `INFRA-005`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: INFRA-004

**Description**: Configure samconfig.toml for deployment settings.

**Implementation Steps**:
1. Create `/infra/samconfig.toml`:
   - Configure default deployment settings
   - Stack name: reunitus-command-center-dev
   - Region: us-east-1 (or configured region)
   - Capabilities: CAPABILITY_IAM
   - Confirm changeset: true
2. Configure separate profiles for dev/staging/prod
3. Test configuration with `sam deploy --guided`

**Acceptance Criteria**:
- [x] samconfig.toml created with defaults
- [x] Deployment profiles for each environment
- [x] Configuration validates with SAM CLI
- [x] Stack name follows conventions

**References**: Requirement 8.1, 8.4

---

### Task 7.6: Create Environment Parameter Files

**ID**: `INFRA-006`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: INFRA-002

**Description**: Create parameter override files for each environment.

**Implementation Steps**:
1. Create `/infra/parameters/dev.json`:
   ```json
   {
     "Parameters": {
       "Environment": "dev",
       "CorsOrigin": "http://localhost:5173"
     }
   }
   ```
2. Create `staging.json` with staging-specific values
3. Create `prod.json` with production-specific values
4. Document parameter usage in README

**Acceptance Criteria**:
- [x] Parameter files for dev, staging, prod
- [x] Each file has environment-specific values
- [x] CORS origins configured appropriately
- [x] Files follow JSON format correctly

**References**: Requirement 8.4, 8.5

---

### Task 7.7: Create Deployment Script

**ID**: `INFRA-007`  
**Priority**: P1  
**Complexity**: Simple  
**Dependencies**: INFRA-005, INFRA-006, BE-007

**Description**: Create deployment script that builds and deploys infrastructure.

**Implementation Steps**:
1. Update root `package.json` deploy script:
   ```bash
   cd backend && yarn build && cd ../infra && sam build && sam deploy
   ```
2. Create `/scripts/deploy.sh`:
   - Accept environment argument (dev/staging/prod)
   - Build backend
   - Run SAM build
   - Run SAM deploy with parameter overrides
   - Display outputs
3. Make script executable
4. Document deployment process in README

**Acceptance Criteria**:
- [x] Deploy script builds backend first
- [x] Script accepts environment argument
- [x] SAM build and deploy execute correctly
- [x] Script displays deployment outputs
- [x] Documentation included

**References**: Requirement 8.1, 8.7

---

## Phase 8: Integration & Validation

**Goal**: Test end-to-end integration and verify success criteria.

### Task 8.1: Test Local Frontend Development

**ID**: `TEST-001`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: All Phase 2, Phase 3, Phase 4 tasks

**Description**: Validate frontend runs in development mode successfully.

**Implementation Steps**:
1. Run `yarn dev` from root
2. Verify frontend starts on http://localhost:5173
3. Test hot module replacement works
4. Navigate through all routes
5. Check responsive layout on mobile/desktop
6. Verify no console errors
7. Test error boundary with deliberate error
8. Verify 404 page displays on invalid route

**Acceptance Criteria**:
- [x] ✅ `yarn dev` starts frontend with hot reload
- [x] All routes render without errors
- [x] Navigation works correctly
- [x] Responsive layout functions properly
- [x] Error boundary catches errors
- [x] 404 page works
- [x] No console errors during normal operation

**References**: Success Criteria #1

---

### Task 8.2: Test Backend Deployment

**ID**: `TEST-002`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: All Phase 5, Phase 7 tasks

**Description**: Deploy backend to AWS and validate health check endpoint.

**Implementation Steps**:
1. Configure AWS credentials
2. Run deployment script: `yarn deploy`
3. Verify CloudFormation stack creates successfully
4. Get API Gateway endpoint from stack outputs
5. Test health check endpoint:
   ```bash
   curl https://{api-endpoint}/dev/health
   ```
6. Verify response format matches HealthResponse type
7. Check CloudWatch Logs for Lambda execution
8. Verify API Gateway metrics in AWS Console

**Acceptance Criteria**:
- [x] ✅ Infrastructure deploys to AWS dev environment successfully
- [x] ✅ Backend health check Lambda responds via API Gateway
- [x] Health check returns 200 status
- [x] Response JSON matches expected format
- [x] Lambda logs appear in CloudWatch
- [x] No deployment errors

**References**: Success Criteria #2, #3

---

### Task 8.3: Test Frontend-Backend Integration

**ID**: `TEST-003`  
**Priority**: P0  
**Complexity**: Medium  
**Dependencies**: TEST-001, TEST-002

**Description**: Connect frontend to deployed backend and validate API communication.

**Implementation Steps**:
1. Update `/frontend/.env` with deployed API endpoint:
   ```
   VITE_API_BASE_URL=https://{api-endpoint}/dev
   ```
2. Start frontend dev server
3. Navigate to Dashboard page
4. Implement health check display in Dashboard (temporary):
   - Call `useHealthCheck()` hook
   - Display status, timestamp, version
5. Verify query succeeds and data displays
6. Test error handling:
   - Stop backend or change URL to invalid endpoint
   - Verify error message displays
7. Check network tab for API calls
8. Verify CORS headers present

**Acceptance Criteria**:
- [x] ✅ Frontend can call backend API successfully
- [x] Health check data displays in UI
- [x] TanStack Query caches response
- [x] Network errors handled gracefully
- [x] CORS works correctly
- [x] ✅ Frontend can handle responses and errors

**References**: Success Criteria #4

---

### Task 8.4: Run Code Quality Checks

**ID**: `TEST-004`  
**Priority**: P0  
**Complexity**: Simple  
**Dependencies**: All tasks

**Description**: Execute all linting and build scripts to ensure code quality.

**Implementation Steps**:
1. Run `yarn lint` from root:
   - Verify no linting errors in frontend
   - Verify no linting errors in backend
2. Run `yarn format` to format all files
3. Run `yarn build` from root:
   - Verify frontend builds successfully
   - Verify backend builds successfully
4. Check build output sizes:
   - Frontend bundle < 500KB (initial)
   - Backend Lambda bundles < 1MB each
5. Fix any issues found

**Acceptance Criteria**:
- [x] ✅ All linting scripts execute without errors
- [x] ✅ All build scripts execute without errors
- [x] Code formatting consistent
- [x] Bundle sizes within acceptable ranges
- [x] No TypeScript errors
- [x] No console warnings during build

**References**: Success Criteria #5

---

## Additional Tasks (Optional / Future)

### Task 9.1: Add Unit Tests for Frontend Components

**ID**: `TEST-005`  
**Priority**: P2  
**Complexity**: Medium  
**Dependencies**: Phase 2 tasks

**Description**: Set up Vitest and write unit tests for React components.

**Implementation Steps**:
1. Install Vitest and testing-library
2. Configure Vitest in vite.config.ts
3. Write tests for:
   - Header component
   - Sidebar component
   - ErrorBoundary
   - LoadingSpinner
4. Add test script to package.json
5. Achieve >80% coverage for components

**Acceptance Criteria**:
- [x] Vitest configured and running
- [x] Component tests pass
- [x] Coverage reports generated
- [x] Tests follow best practices

**References**: Design Section "Testing Strategy"

---

### Task 9.2: Add Unit Tests for Backend Handlers

**ID**: `TEST-006`  
**Priority**: P2  
**Complexity**: Medium  
**Dependencies**: Phase 5 tasks

**Description**: Set up Jest and write unit tests for Lambda handlers.

**Implementation Steps**:
1. Install Jest and ts-jest
2. Configure Jest for TypeScript
3. Write tests for:
   - Base handler wrapper
   - Response utilities
   - Health check handler
4. Mock API Gateway events
5. Add test script to package.json

**Acceptance Criteria**:
- [x] Jest configured for backend
- [x] Handler tests pass
- [x] Mocks work correctly
- [x] Coverage >80% for handlers

**References**: Design Section "Testing Strategy"

---

### Task 9.3: Create README with Setup Instructions

**ID**: `DOC-001`  
**Priority**: P2  
**Complexity**: Simple  
**Dependencies**: All Phase 1-7 tasks

**Description**: Write comprehensive README for project setup and development.

**Implementation Steps**:
1. Create `/README.md` with sections:
   - Project overview
   - Prerequisites
   - Installation instructions
   - Development workflow
   - Deployment instructions
   - Project structure
   - Available scripts
   - Troubleshooting
2. Include code examples
3. Add badges for build status (future)

**Acceptance Criteria**:
- [x] README covers all setup steps
- [x] Instructions clear and complete
- [x] Examples provided
- [x] Troubleshooting section helpful

**References**: Design Section "Supporting References"

---

### Task 9.4: Add API Documentation

**ID**: `DOC-002`  
**Priority**: P2  
**Complexity**: Simple  
**Dependencies**: Phase 5 tasks

**Description**: Document backend API endpoints and response formats.

**Implementation Steps**:
1. Create `/backend/docs/api.md`
2. Document health check endpoint:
   - Method, path, parameters
   - Request/response schemas
   - Example requests/responses
   - Error codes
3. Set up API documentation format for future endpoints
4. Consider OpenAPI/Swagger specification

**Acceptance Criteria**:
- [x] API documentation created
- [x] Health check endpoint documented
- [x] Format ready for future endpoints
- [x] Examples included

**References**: Design Section "Health Check Handler"

---

## Task Dependency Graph

```
SETUP-001 → SETUP-002 → SETUP-003
                ↓
SETUP-001 → SETUP-004
                ↓
SETUP-002 → SETUP-005 → SETUP-006 → SETUP-007
                ↓           ↓
            UI-001 → UI-002 → UI-003 → UI-004
                               ↓           ↓
                           UI-005 ← ← UI-006
                               ↓
                           UI-007, UI-008, UI-009
                               ↓
                        UI-010, UI-011, UI-012
                               ↓
SETUP-005 → ROUTE-001 → ROUTE-002 → ROUTE-003 → ROUTE-004
                                                      ↓
                        UI-006, ROUTE-004 → ROUTE-005 → ROUTE-006
                                                      ↓
SETUP-005 → API-001 → API-002, API-003
                         ↓         ↓
                    API-005 ← API-004 → ROUTE-004
                         ↓
                    API-006

SETUP-002 → BE-001 → BE-002 → BE-003
                ↓                ↓
            BE-004 → BE-005 → BE-006
                ↓                ↓
            SETUP-003 → BE-009   ↓
                                 ↓
            BE-003, BE-006 → BE-007
                                 ↓
            BE-001, SETUP-004 → BE-008

BE-001 → DB-001 → DB-002 → DB-003 → DB-004
            ↓                  ↓
        DB-005 ← ← ← ← ← DB-006

SETUP-001 → INFRA-001 → INFRA-002 → INFRA-003
                            ↓           ↓
                        INFRA-006   INFRA-003, BE-006 → INFRA-004
                                                           ↓
                        INFRA-004 → INFRA-005 → INFRA-007
                                        ↓
                        INFRA-002 → INFRA-006

Phase 2,3,4 → TEST-001 ┐
Phase 5,7 → TEST-002   ├→ TEST-003
                       └→ TEST-004
```

---

## Implementation Notes

### Priority Guide

- **P0 (Critical)**: Must be completed for MVP to function. Block deployment if not done.
- **P1 (Important)**: Should be completed for full functionality. Can be deferred if time-constrained.
- **P2 (Nice-to-have)**: Enhances developer experience or documentation. Can be done post-MVP.

### Complexity Estimates

- **Simple**: 1-2 hours
- **Medium**: 3-6 hours
- **Complex**: 1-2 days

### Recommended Implementation Order

1. Complete Phase 1 (Foundation) first - nothing works without this
2. Build Phase 2 (Frontend Shell) and Phase 3 (Routing) together
3. Add Phase 4 (API Layer) to enable backend communication
4. Implement Phase 5 (Backend) and Phase 7 (Infrastructure) in parallel
5. Add Phase 6 (Database) - can be done independently
6. Execute Phase 8 (Integration) to validate everything works
7. Optional tasks as time permits

### Testing Strategy

- Test incrementally after completing each phase
- Don't wait until the end to test integration
- Use browser DevTools and Network tab extensively
- Check CloudWatch Logs for Lambda debugging
- Use TanStack Query DevTools for API state inspection

---

**End of Tasks Document**

**Next Step**: Begin implementation starting with Phase 1 tasks, or use `/kiro/spec-impl application-setup` to start guided implementation.

