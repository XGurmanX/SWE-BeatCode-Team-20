FROM node:24-alpine
WORKDIR /app
COPY . .
RUN npm i --omit=dev
CMD ["node", "./src/index.js"]
