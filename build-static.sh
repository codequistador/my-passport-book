#!/bin/bash

echo "🚀 Building static version for GitHub Pages..."

# Create backup of original page
cp src/app/page.tsx src/app/page.tsx.backup

# Replace with static demo
cp src/app/static-demo/page.tsx src/app/page.tsx

# Build static version
npm run build

# Restore original page
mv src/app/page.tsx.backup src/app/page.tsx

echo "✅ Static build complete! Files are in the 'out' directory."
echo "📁 Upload the contents of 'out' to your GitHub Pages repository."
