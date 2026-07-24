# Build context is typescript/, not typescript/frontend — see backend/Dockerfile
# for why (single workspace lockfile at the root).

FROM node:22-alpine AS build
WORKDIR /repo

COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci

COPY frontend ./frontend

# Vite resolves import.meta.env at build time and inlines the values into the
# bundle. These must therefore be build arguments — the old compose file passed
# them as runtime environment variables, where they did nothing.
ARG VITE_API_URL
ARG VITE_RECAPTCHA_SITE_KEY
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_RECAPTCHA_SITE_KEY=$VITE_RECAPTCHA_SITE_KEY

RUN npm run build --workspace frontend

FROM node:22-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

RUN npm install -g serve@14 && npm cache clean --force

COPY --from=build /repo/frontend/dist ./dist

USER node
EXPOSE 5173

# -s rewrites unknown paths to index.html. Without it every direct hit on a
# client route — /admin/payments, or any reload — would answer 404.
CMD ["serve", "-s", "dist", "-l", "5173"]
