# Reunitus Command Center

A leadership intelligence platform for reunion organizations to manage events, volunteers, and member engagement.

## 🏗️ Architecture

This is a monorepo project with the following structure:

- **frontend/** - React + Vite + Material UI web application
- **backend/** - AWS Lambda functions with Node.js
- **shared/** - Shared TypeScript types and utilities
- **infra/** - AWS SAM infrastructure as code

## 📋 Prerequisites

- **Node.js** >= 18.0.0
- **Yarn** >= 1.22.0
- **AWS CLI** configured with appropriate credentials
- **AWS SAM CLI** for infrastructure deployment

## 🚀 Quick Start

### 1. Install Dependencies

```bash
yarn install
```

This will install dependencies for all workspaces (frontend, backend, shared).

### 2. Set Up Environment Variables

Create `.env` files based on the examples:

```bash
# Frontend
cp frontend/.env.example frontend/.env

# Backend
cp backend/.env.example backend/.env
```

Edit the `.env` files with your configuration.

### 3. Start Development Servers

```bash
# Start both frontend and backend
yarn dev

# Or start individually
yarn workspace @reunitus/frontend dev
yarn workspace @reunitus/backend dev
```

The frontend will be available at http://localhost:5173

## 🔧 Available Scripts

### Root Level

- `yarn dev` - Start frontend and backend concurrently
- `yarn build` - Build all workspaces
- `yarn test` - Run tests across all workspaces
- `yarn lint` - Lint all code
- `yarn format` - Format code with Prettier
- `yarn deploy` - Build and deploy to AWS

### Frontend

- `yarn workspace @reunitus/frontend dev` - Start dev server
- `yarn workspace @reunitus/frontend build` - Build for production
- `yarn workspace @reunitus/frontend preview` - Preview production build
- `yarn workspace @reunitus/frontend lint` - Run ESLint

### Backend

- `yarn workspace @reunitus/backend build` - Build Lambda functions
- `yarn workspace @reunitus/backend dev` - Watch mode for development
- `yarn workspace @reunitus/backend lint` - Run ESLint

## 🚢 Deployment

### Deploy to AWS

1. Ensure AWS CLI is configured:
   ```bash
   aws configure
   ```

2. Build backend:
   ```bash
   cd backend && yarn build
   ```

3. Deploy infrastructure:
   ```bash
   cd infra
   sam build
   sam deploy --guided  # First time only
   sam deploy           # Subsequent deployments
   ```

Or use the deployment script:
```bash
./scripts/deploy.sh dev     # Deploy to dev
./scripts/deploy.sh staging # Deploy to staging
./scripts/deploy.sh prod    # Deploy to prod
```

### Get API Endpoint

After deployment, get your API endpoint:
```bash
aws cloudformation describe-stacks \
  --stack-name reunitus-command-center-dev \
  --query 'Stacks[0].Outputs'
```

Update `frontend/.env` with the API endpoint:
```
VITE_API_BASE_URL=https://your-api-id.execute-api.us-east-1.amazonaws.com/dev
```

## 📁 Project Structure

```
reunitus-command-center/
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── routes/         # Page components
│   │   ├── lib/            # Utilities and configurations
│   │   ├── services/       # API service layer
│   │   ├── hooks/          # Custom React hooks
│   │   └── types/          # TypeScript types
│   └── public/             # Static assets
├── backend/                # Lambda functions
│   ├── src/
│   │   ├── functions/      # Lambda handlers
│   │   ├── shared/         # Shared backend utilities
│   │   ├── db/             # Database layer
│   │   └── services/       # Business logic
│   └── dist/               # Built artifacts
├── shared/                 # Shared code
│   └── src/
│       └── types/          # Shared TypeScript types
├── infra/                  # Infrastructure as code
│   ├── template.yaml       # SAM template
│   ├── samconfig.toml      # SAM configuration
│   └── parameters/         # Environment parameters
└── scripts/                # Deployment scripts
```

## 🛠️ Technology Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Material UI (MUI)** - Component library
- **React Router** - Client-side routing
- **TanStack Query** - Server state management
- **Axios** - HTTP client
- **TypeScript** - Type safety

### Backend
- **Node.js 20** - Runtime
- **AWS Lambda** - Serverless compute
- **API Gateway** - HTTP API
- **Drizzle ORM** - Database ORM
- **MySQL** - Database (Aurora Serverless)
- **TypeScript** - Type safety

### Infrastructure
- **AWS SAM** - Infrastructure as Code
- **CloudFormation** - AWS resource management
- **CloudWatch** - Logging and monitoring

## 🧪 Testing

Run tests across all workspaces:
```bash
yarn test
```

Run tests for specific workspace:
```bash
yarn workspace @reunitus/frontend test
yarn workspace @reunitus/backend test
```

## 📝 Code Quality

### Linting
```bash
yarn lint
```

### Formatting
```bash
yarn format        # Format all files
yarn format:check  # Check formatting without changes
```

## 🐛 Troubleshooting

### Port Already in Use
If port 5173 is already in use, you can change it in `frontend/vite.config.ts`:
```typescript
server: {
  port: 3000, // Change to your preferred port
}
```

### AWS Deployment Issues
- Ensure AWS CLI is configured: `aws configure list`
- Check CloudFormation stack events for errors
- Verify SAM CLI version: `sam --version` (should be >= 1.100.0)

### TypeScript Errors
```bash
# Check types without building
yarn workspace @reunitus/frontend type-check
yarn workspace @reunitus/backend type-check
```

### Database Connection Issues
- Verify database credentials in `.env`
- Check security group rules allow Lambda access
- Ensure database is in same VPC as Lambda functions

## 📚 Documentation

- [Frontend Architecture](./frontend/README.md)
- [Backend API Documentation](./backend/docs/api.md)
- [Infrastructure Guide](./infra/README.md)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Run linting and tests
4. Submit a pull request

## 📄 License

Copyright © 2026 Reunitus. All rights reserved.

