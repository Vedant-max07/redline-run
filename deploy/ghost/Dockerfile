FROM node:22-alpine
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.18.0 --activate
COPY ghost-source/package.json ghost-source/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod
COPY ghost-source/ghost_server.mjs ./ghost_server.mjs
COPY ghost-source/lib/sim.mjs ./lib/sim.mjs

ENV HOST=0.0.0.0 PORT=8791
EXPOSE 8791
USER node
CMD ["node", "ghost_server.mjs"]
