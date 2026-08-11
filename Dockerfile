# Stage 1: Build Backend & Frontend
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root and package definitions
COPY package*.json ./
COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

# Install dependencies
RUN npm run install:all

# Copy source code
COPY backend ./backend
COPY frontend ./frontend

# Build backend and frontend
RUN npm run build:backend
RUN npm run build:frontend

# Stage 2: Production Execution
FROM node:20-alpine AS runner
WORKDIR /app

COPY --from=builder /app/backend/package*.json ./backend/
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/backend/src/utils/schema.sql ./backend/dist/utils/schema.sql

WORKDIR /app/backend
RUN npm install --only=production

EXPOSE 5000
CMD ["npm", "start"]
