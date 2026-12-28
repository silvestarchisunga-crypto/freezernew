FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
  ffmpeg git python3 make g++ curl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm config set allow-git all && npm install --legacy-peer-deps

COPY . .

ENV NODE_ENV=production

CMD ["npm", "start"]
