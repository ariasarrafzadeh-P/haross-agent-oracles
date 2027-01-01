FROM node:22-alpine
WORKDIR /app
COPY package.json README.md LICENSE glama.json ./
COPY src ./src
CMD ["node", "src/index.js"]
