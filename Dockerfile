# Base image with both Python + Node
FROM python:3.11-slim AS base
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    ca-certificates \
    gnupg \
    supervisor \
    && rm -rf /var/lib/apt/lists/*
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - \
    && apt-get update && apt-get install -y nodejs \
    && npm install -g pnpm \
    && rm -rf /var/lib/apt/lists/*

FROM base AS backend
WORKDIR /app/backend
COPY backend/ ./
RUN pip install --upgrade --no-cache-dir pip && pip install -r requirements.txt
RUN pip install --ignore-installed uvicorn==0.20.0

FROM base AS frontend
WORKDIR /app/frontend
COPY frontend/ ./
RUN pnpm install

FROM base AS dev
WORKDIR /app
COPY --from=backend /app/backend ./backend
COPY --from=frontend /app/frontend ./frontend

EXPOSE 8000 5173
ENV FASTAPI_ENV=development
ENV NODE_ENV=development

COPY docker/dev-entrypoint.sh /usr/local/bin/dev-entrypoint.sh
RUN chmod +x /usr/local/bin/dev-entrypoint.sh

# Supervisor config
COPY docker/supervisord.conf /etc/supervisor/conf.d/supervisord.conf
# Start both backend and frontend using supervisor
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]
