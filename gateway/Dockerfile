FROM node:22-alpine AS pwa-build
WORKDIR /app
COPY pwa/package*.json ./
RUN npm ci --no-audit --no-fund
COPY pwa/ ./
RUN npm run build

FROM nginx:1.27-alpine
COPY gateway/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=pwa-build /app/dist/ /usr/share/nginx/html/
EXPOSE 80
