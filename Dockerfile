FROM node:20-bullseye-slim

RUN apt-get update && apt-get install -y \
  ffmpeg git python3 make g++ curl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm config set allow-git all && npm install --legacy-peer-deps

COPY . .

ENV NODE_ENV=production
ENV PORT=7860
EXPOSE 7860

CMD ["npm", "start"]
