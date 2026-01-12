# Gunakan image Node.js versi 18
FROM node:18-alpine

# Set folder kerja di dalam container
WORKDIR /app

# Copy package.json dan install dependency
COPY package*.json ./
RUN npm install

# Copy semua file kodingan
COPY . .

# Jalankan aplikasi
CMD ["npm", "start"]