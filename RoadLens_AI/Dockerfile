# RoadLens AI — Unified Multi-Stage Production Dockerfile Blueprint (Phase 3 Cloud Run)
# Combines the built React/Vite SPA static bundle with the Python FastAPI ML backend.

# Stage 1: Build React Frontend (Activated in Phase 3 once frontend/ is implemented)
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: FastAPI + ML Runtime (scikit-learn, LightGBM, SHAP)
FROM python:3.11-slim AS runtime
WORKDIR /app

# Install OpenMP runtime required by LightGBM & scikit-learn
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ ./backend/
COPY artifacts/ ./artifacts/
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

ENV PYTHONUNBUFFERED=1
ENV PORT=8080
EXPOSE 8080

# FastAPI serves /api/* routes and mounts ./frontend/dist for SPA fallback in Phase 3
CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8080}"]
