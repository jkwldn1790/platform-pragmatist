FROM node:26.15.0-alpine@sha256:86e5f875d14818ce8131f24a3e8936c20694140045b8f03b645e60534852424e AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY astro.config.mjs tsconfig.json ./
COPY scripts/ scripts/
COPY src/ src/
COPY public/ public/
RUN npm run build

FROM nginx:stable-alpine@sha256:f0727776f9401cbf050049551a438f4a5343b007220b14c9432af54a0bb9a849
# Apply Alpine security fixes released since the pinned Nginx image.
RUN apk upgrade --no-cache busybox busybox-binsh ssl_client zlib
COPY config/nginx/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /srv/site
USER nginx
EXPOSE 8080
ENTRYPOINT ["nginx", "-g", "daemon off;"]
