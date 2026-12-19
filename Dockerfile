FROM node:24-bookworm-slim

ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY server ./server
COPY shared ./shared

# Keep the SQLite database on a persistent volume.
ENV EMBER_DB_PATH=/data/ember.sqlite
VOLUME /data

CMD ["node", "server/bot.mjs"]
