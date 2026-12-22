FROM node:24-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.32.1 --activate
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json .npmrc ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN --mount=type=secret,id=github_token,env=GITHUB_TOKEN pnpm build
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=4173
COPY --from=builder /app/dist ./dist
COPY static-server.mjs feed.mjs search.mjs ./
USER node
EXPOSE 4173
CMD ["node","static-server.mjs"]
