FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-fund --no-audit
COPY update-countries.mjs ./
ARG COUNTRY_REVISION=2026-12
RUN node update-countries.mjs
COPY *.mjs ./
COPY public ./public
COPY signature ./signature
COPY test/public.test.mjs ./test/
RUN npm run build && node --test test/public.test.mjs && npm prune --omit=dev --ignore-scripts --no-fund --no-audit
ENV NODE_ENV=production
CMD ["node", "server.mjs"]
