FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY relay.mjs companion.ts ./
USER node
ENV HOST=0.0.0.0 ORIGIN=https://spielzeuge.kapitonov.su
CMD ["node", "relay.mjs"]
