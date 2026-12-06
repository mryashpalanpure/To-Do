FROM node:20-alpine AS dependencies

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

FROM node:20-alpine AS production 

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules

COPY src ./src

EXPOSE 5000

CMD ["node","src/index.js"]