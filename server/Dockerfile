# Stage 1: Base image
FROM node:20-alpine AS base
WORKDIR /app

# Stage 2: Install production dependencies only
FROM base AS deps
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else npm install --omit=dev; fi && npm cache clean --force

# Stage 3: Development stage (optional target: --target development)
FROM base AS development
ENV NODE_ENV=development
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
COPY . .
EXPOSE 5000
CMD ["npm", "run", "dev"]

# Stage 4: Production runtime image
FROM base AS production
ENV NODE_ENV=production
ENV PORT=5000

# Use the built-in non-root 'node' user for least-privilege execution
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src

USER node
EXPOSE 5000

HEALTHCHECK --interval=15s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:5000/api/health').then((r) => { if (!r.ok) process.exit(1); }).catch(() => process.exit(1))"

CMD ["node", "src/index.js"]
