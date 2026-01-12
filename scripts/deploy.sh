#!/bin/bash

# Deployment script for Reunitus Command Center
# Usage: ./scripts/deploy.sh [environment]
# Example: ./scripts/deploy.sh dev

set -e

# Default to dev environment
ENV=${1:-dev}

# Validate environment
if [[ ! "$ENV" =~ ^(dev|staging|prod)$ ]]; then
  echo "Error: Invalid environment. Must be dev, staging, or prod."
  exit 1
fi

echo "🚀 Deploying to $ENV environment..."

# Build backend
echo "📦 Building backend..."
cd backend
yarn build
cd ..

# Build and deploy infrastructure
echo "🏗️  Building SAM application..."
cd infra
sam build

echo "🚀 Deploying to AWS..."
sam deploy --config-env $ENV --parameter-overrides-file parameters/${ENV}.json

echo "✅ Deployment complete!"
echo ""
echo "To get the API endpoint, run:"
echo "aws cloudformation describe-stacks --stack-name reunitus-command-center-$ENV --query 'Stacks[0].Outputs'"

