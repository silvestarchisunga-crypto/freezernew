FROM node:20-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    git \
    python3 \
    make \
    g++ \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./

# Do NOT use: npm config set allow-git all
# Render's npm 10 does not support that key and the build exits with code 1.
# Git is already installed above, so npm can fetch git dependencies normally.

RUN npm cache clean --force \
    && npm install --legacy-peer-deps

COPY . .

ENV NODE_ENV=production

CMD ["npm", "start"]
