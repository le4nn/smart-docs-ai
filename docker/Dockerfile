 # syntax=docker/dockerfile:1
 FROM node:20-slim AS deps
 WORKDIR /app
 COPY package*.json ./
 RUN npm ci --no-audit --no-fund

 FROM node:20-slim AS build
 WORKDIR /app
 COPY --from=deps /app/node_modules ./node_modules
 COPY tsconfig.json ./
 COPY src ./src
 RUN npx tsc -p tsconfig.json

 FROM node:20-slim AS runner
 WORKDIR /app
 ENV NODE_ENV=production
 COPY package*.json ./
 RUN npm ci --omit=dev --no-audit --no-fund
 COPY --from=build /app/dist ./dist
 EXPOSE 3000
 CMD ["node", "dist/index.js"]
