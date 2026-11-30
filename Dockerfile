 # ==========================================
# CODEVOICE - Frontend Docker Configuration
# ==========================================

FROM node:20-alpine

# Set application directory
WORKDIR /app

# Copy package manifests
COPY package*.json ./

# Install project dependencies
RUN npm ci

# Copy application source
COPY . .

# Build React + TypeScript application
RUN npm run build

# Expose frontend port
EXPOSE 3000

# Start Vite preview server
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "3000"]
