# Immagine portabile: gioco compilato più server co-op (PORT, default 8787)
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
COPY --from=build /app/src ./src
COPY --from=build /app/server ./server
ENV PORT=8787
EXPOSE 8787
USER node
CMD ["node", "server/index.js"]
