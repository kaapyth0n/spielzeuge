FROM node:22-alpine
WORKDIR /app
COPY package.json pulse.mjs shape.mjs ./
USER node
ENV HOST=0.0.0.0 ORIGIN=https://spielzeuge.kapitonov.su DATA=/data
CMD ["node", "pulse.mjs"]
