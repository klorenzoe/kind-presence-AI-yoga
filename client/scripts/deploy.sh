#!/bin/bash
set -e

# Kind Presence Yoga Frontend - Deploy to S3 + CloudFront
# Usage: ./scripts/deploy.sh [env]
# Example: ./scripts/deploy.sh prod

ENV=${1:-prod}
PARAMS_FILE=".params/${ENV}.ini"

echo "🚀 Deploying to environment: $ENV"

# Check if params file exists
if [ ! -f "$PARAMS_FILE" ]; then
    echo "❌ Error: Params file not found: $PARAMS_FILE"
    exit 1
fi

# Load parameters from ini file
source <(grep -v '^#' "$PARAMS_FILE" | grep '=' | sed 's/ *= */=/g')

# Validate required variables
if [ -z "$DomainName" ]; then
    echo "❌ Error: DomainName not set in $PARAMS_FILE"
    exit 1
fi

BUCKET_NAME="${DomainName}-static"
STACK_NAME="kind-presence-yoga-frontend-${ENV}"

echo "📦 Building Next.js application..."
# Load environment variables for build
if [ -f "environment/.env.${ENV}" ]; then
    export $(grep -v '^#' "environment/.env.${ENV}" | xargs)
fi
npm run build

# Check if build output exists
if [ ! -d "out" ]; then
    echo "❌ Error: Build output directory 'out' not found."
    echo "   Make sure next.config.ts has output: 'export' configured."
    exit 1
fi

echo "☁️  Getting CloudFront Distribution ID..."
DISTRIBUTION_ID=$(aws cloudformation describe-stacks \
    --stack-name "$STACK_NAME" \
    --query "Stacks[0].Outputs[?OutputKey=='CloudFrontDistributionId'].OutputValue" \
    --output text 2>/dev/null || echo "")

if [ -z "$DISTRIBUTION_ID" ] || [ "$DISTRIBUTION_ID" == "None" ]; then
    echo "⚠️  Warning: Could not get CloudFront Distribution ID from stack '$STACK_NAME'"
    echo "   Skipping cache invalidation. Deploy infrastructure first with: sam deploy"
fi

echo "📤 Uploading to S3 bucket: $BUCKET_NAME"
aws s3 sync out/ "s3://${BUCKET_NAME}" \
    --delete \
    --cache-control "public, max-age=31536000, immutable" \
    --exclude "*.html" \
    --exclude "_next/data/*"

# Upload HTML files with shorter cache
aws s3 sync out/ "s3://${BUCKET_NAME}" \
    --cache-control "public, max-age=0, must-revalidate" \
    --include "*.html" \
    --content-type "text/html"

# Upload _next/data with shorter cache (for ISR/SSG data)
if [ -d "out/_next/data" ]; then
    aws s3 sync out/_next/data/ "s3://${BUCKET_NAME}/_next/data/" \
        --cache-control "public, max-age=0, must-revalidate"
fi

echo "✅ Upload complete!"

# Invalidate CloudFront cache
if [ -n "$DISTRIBUTION_ID" ] && [ "$DISTRIBUTION_ID" != "None" ]; then
    echo "🔄 Invalidating CloudFront cache..."
    INVALIDATION_ID=$(aws cloudfront create-invalidation \
        --distribution-id "$DISTRIBUTION_ID" \
        --paths "/*" \
        --query "Invalidation.Id" \
        --output text)
    
    echo "   Invalidation ID: $INVALIDATION_ID"
    echo "✅ Cache invalidation started!"
else
    echo "⚠️  Skipping CloudFront invalidation (no distribution ID)"
fi

echo ""
echo "🎉 Deployment complete!"
echo "   Website URL: https://${DomainName}"
