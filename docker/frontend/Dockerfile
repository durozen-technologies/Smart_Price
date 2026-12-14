FROM node:22-slim AS builder

WORKDIR /app

COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/backend/package.json apps/backend/package.json
COPY apps/owner-web/package.json apps/owner-web/package.json
COPY apps/display-app/package.json apps/display-app/package.json

RUN npm ci

COPY packages/shared packages/shared
COPY apps/owner-web apps/owner-web
COPY apps/display-app apps/display-app

ARG NEXT_PUBLIC_API_URL=/api/v1
ARG NEXT_PUBLIC_APP_NAME="DUROZEN SMARTPRICE"
ARG NEXT_PUBLIC_APP_VERSION=1.0.0
ARG VITE_API_URL=/api/v1
ARG VITE_WS_URL=
ARG VITE_APP_VERSION=1.0.0

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_APP_NAME=$NEXT_PUBLIC_APP_NAME
ENV NEXT_PUBLIC_APP_VERSION=$NEXT_PUBLIC_APP_VERSION
ENV NEXT_TELEMETRY_DISABLED=1
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_WS_URL=$VITE_WS_URL
ENV VITE_APP_VERSION=$VITE_APP_VERSION

RUN npm --workspace=@smartprice/shared run build \
  && npm --workspace=@smartprice/owner-web run build \
  && npm --workspace=@smartprice/display-app run build

FROM node:22-slim AS runner

RUN apt-get update && apt-get install -y --no-install-recommends nginx ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared/package.json ./packages/shared/package.json
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder /app/packages/shared/dist-esm ./packages/shared/dist-esm
COPY --from=builder /app/apps/owner-web/package.json ./apps/owner-web/package.json
COPY --from=builder /app/apps/owner-web/next.config.ts ./apps/owner-web/next.config.ts
COPY --from=builder /app/apps/owner-web/public ./apps/owner-web/public
COPY --from=builder /app/apps/owner-web/.next ./apps/owner-web/.next
COPY --from=builder /app/apps/display-app/dist /var/www/display

COPY docker/frontend/nginx.conf /etc/nginx/sites-available/default
COPY docker/frontend/start.sh /app/start.sh

RUN sed -i 's/\r$//' /app/start.sh && chmod +x /app/start.sh

EXPOSE 80

CMD ["/app/start.sh"]
