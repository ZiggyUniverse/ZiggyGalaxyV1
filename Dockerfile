# ==============================================================================
# STAGE 1: COMPILE REACT/VITE FRONTEND BUNDLE
# ==============================================================================
FROM node:18-alpine AS frontend-builder
WORKDIR /app

# Install dependencies first for optimal layer caching
COPY package.json package-lock.json* ./
RUN npm install --include=optional

# Copy full frontend sources and compile static static files
COPY index.html tsconfig.json vite.config.ts ./
COPY src/ ./src/
COPY public/ ./public/
COPY scripts/ ./scripts/
RUN npm run build

# ==============================================================================
# STAGE 2: BUILD FASTAPI AUTONOMOUS AGENT RUNTIME
# ==============================================================================
FROM python:3.10-slim AS backend-runner
WORKDIR /app

# Install system dependencies (e.g. gcc for compiled requirements if any)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy backend requirements and install python pip packages
COPY backend/requirements.txt ./backend/
RUN pip install --no-cache-dir -r backend/requirements.txt

# Copy backend python codebase
COPY backend/ ./backend/

# Copy compiled frontend assets from Stage 1 to /dist
COPY --from=frontend-builder /app/dist/ ./dist/

# Railway injects PORT automatically
EXPOSE 3000

ENV ENVIRONMENT=production

CMD uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-3000}


