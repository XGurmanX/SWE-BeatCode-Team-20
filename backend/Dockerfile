FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src

ENV PORT=1234
EXPOSE 1234
CMD ["node", "src/index.js"]
