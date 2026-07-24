# Build context is typescript/, not typescript/backend — the npm workspace has
# a single lockfile at the repository root, and `npm ci` refuses to run without
# it. The previous version built from backend/ and installed with
# --only=production before running the Nest compiler, so it could never have
# worked: the compiler lives in devDependencies.

FROM node:22-alpine AS build
WORKDIR /repo

# Manifests first — this layer only changes when dependencies do.
COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci

COPY backend ./backend
RUN npm run build --workspace backend

FROM node:22-alpine AS production
WORKDIR /repo
ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /repo/backend/dist ./backend/dist

WORKDIR /repo/backend
USER node
EXPOSE 3000

# Straight to node, not through npm: a wrapper process swallows signals, and
# the container would then take the full timeout to stop on every deploy.
CMD ["node", "dist/main.js"]
