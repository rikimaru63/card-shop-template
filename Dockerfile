FROM node:24.22.1-bookworm-slim@sha256:be8204d4bd327363357f532187b752ff62759c31bedf98e9e18fc08c9cbd605c
RUN apt-get update && apt-get install -y --no-install-recommends openssl && apt-get clean
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY next.config.js tsconfig.json tailwind.config.ts postcss.config.js components.json .eslintrc.json ./
COPY prisma/schema.prisma ./prisma/schema.prisma
COPY src ./src
COPY public ./public
COPY tests ./tests
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_ENABLE_BOX
ARG NEXT_PUBLIC_ENABLE_GRADING
ARG NEXT_PUBLIC_ENABLE_OTHER
ARG NEXT_PUBLIC_INSTAGRAM_URL
ARG NEXT_PUBLIC_LOGO_AS_TEXT
ARG NEXT_PUBLIC_REGION
ARG NEXT_PUBLIC_SITE_DESCRIPTION
ARG NEXT_PUBLIC_SITE_NAME
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:1/build NEXTAUTH_SECRET=build-only-unusable-session-secret NEXTAUTH_URL=http://127.0.0.1:3000 RESEND_API_KEY=re_build_only_placeholder NODE_OPTIONS=--max-old-space-size=1280 npm run build
RUN mkdir -p /app/.next/cache && chown -R node:node /app/.next
COPY healthcheck.cjs ./healthcheck.cjs
ENV NODE_ENV=production
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=8s --start-period=30s --retries=5 CMD ["node", "/app/healthcheck.cjs"]
CMD ["npm", "start"]
