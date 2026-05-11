# Use the official Node LTS image
FROM node:20-alpine

# Create app directory
WORKDIR /app

# Install app dependencies (package.json + package-lock.json)
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Build step – not needed for plain JS, but keep it if you later add Babel/TS
# RUN npm run build

# Expose the port defined in .env (default 3001)
EXPOSE 3001

# Start the app
CMD ["node", "server.js"]
