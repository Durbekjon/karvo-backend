
# -----------------------------
# Stage 1: Build
# -----------------------------
FROM node:22-alpine AS build

WORKDIR /app

# Install all deps (dev + prod) to build TypeScript
COPY package*.json ./
RUN npm install

# Copy source code and build
COPY . .
RUN npm run build

# -----------------------------
# Stage 2: Production
# -----------------------------
FROM node:22-alpine

WORKDIR /app

# Install only production dependencies
COPY package*.json ./
RUN npm install --omit=dev

# Copy compiled JS (includes i18n files from build)
COPY --from=build /app/dist ./dist
# Copy production ormconfig for migrations
COPY --from=build /app/src/ormconfig.prod.js ./dist/ormconfig.prod.js
# Copy source files needed for migrations (TS files) - optional, only if needed
COPY src ./src

# Expose port
EXPOSE 3000

# Entrypoint
# RUN ls
COPY entrypoint.sh ./
RUN chmod +x entrypoint.sh

CMD ["./entrypoint.sh"]
