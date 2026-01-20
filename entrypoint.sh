#!/bin/sh
# Safe migration + start script

echo "Running migrations..."
echo "Current directory: $(pwd)"
echo "Checking for ormconfig.prod.js..."
ls -la dist/ormconfig.prod.js || echo "Warning: ormconfig.prod.js not found in dist/"

# Run migrations using the production ormconfig
npm run migration-prod || {
  echo "Migration failed! Exiting."
  exit 1
}

echo "Migrations completed successfully!"

echo "Starting app..."
npm run start:prod
