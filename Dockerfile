FROM node:18-alpine AS builder
WORKDIR /app

# Install deps and build
COPY package.json package-lock.json* tsconfig.json ./
RUN npm install

COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV LOG_PRETTY=false
ENV LOG_LEVEL=info

COPY package.json package-lock.json* ./
RUN npm install --omit=dev

# Copy built artifacts
COPY --from=builder /app/dist ./dist

EXPOSE 3000
CMD ["node", "dist/server.js"]
