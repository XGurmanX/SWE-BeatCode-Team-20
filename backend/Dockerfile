FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY database ./database
COPY public ./public

ENV PORT=1234
EXPOSE 1234

CMD ["sh", "-c", "npm run migrate && exec npm start"]
