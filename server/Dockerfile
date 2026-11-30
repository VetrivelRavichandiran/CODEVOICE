# ==========================================
# CODEVOICE - Backend Docker Configuration
# ==========================================

FROM node:20-alpine

# Application directory
WORKDIR /app

# Copy backend package configuration
COPY package.json ./

# Install production dependencies
RUN npm install --omit=dev

# Copy backend source code
COPY . .

# Backend port
ENV PORT=8787

# Allow frontend communication
ENV CORS_ORIGIN=*

# Expose backend port
EXPOSE 8787

# Start CODEVOICE backend
CMD ["npm", "start"]
