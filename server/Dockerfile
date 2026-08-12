# Dockerfile for backend
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
RUN npm install-scripts approve better-sqlite3
RUN npm install-scripts approve puppeteer
COPY server/ ./server/
WORKDIR /app/server

FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache chromium
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/server ./src
EXPOSE 5000
CMD ["node", "src/index.js"]