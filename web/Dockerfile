FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-fund --no-audit
COPY update-countries.mjs ./
ARG COUNTRY_REVISION=2026-12
RUN node update-countries.mjs
COPY *.mjs ./
COPY public ./public
ENV NODE_ENV=production
CMD ["node", "server.mjs"]
