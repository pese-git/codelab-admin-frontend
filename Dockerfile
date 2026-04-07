# Multi-stage build для codelab-admin-frontend (Next.js)
# Stage 1: Dependencies
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci --legacy-peer-deps

# Stage 2: Builder
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build the Next.js application
RUN npm run build

# Stage 3: Runtime
FROM node:22-alpine AS runner
WORKDIR /app

# Установим dumb-init для корректной обработки сигналов
RUN apk add --no-cache dumb-init

# Копируем только необходимые файлы из builder stage
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

# Создаем непривилегированного пользователя
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

# Устанавливаем правильные права доступа
RUN chown -R nextjs:nodejs /app

USER nextjs

# Открываем порт
EXPOSE 3010

# Healthcheck для контейнера
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3010/ || exit 1

# Запускаем приложение
CMD ["npm", "start"]
