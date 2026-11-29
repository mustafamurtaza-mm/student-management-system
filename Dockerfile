
FROM node:22-bookworm-slim

WORKDIR /app

# Install native build dependencies
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Copy dependency files
COPY package*.json ./

# Install production dependencies
RUN npm ci --omit=dev

# Copy application files
COPY app.js server.js ./
COPY public ./public

# Create database directory
RUN mkdir -p /app/data

ENV PORT=3000
ENV DB_FILE=/app/data/students.db

EXPOSE 3000

CMD ["npm", "start"]
