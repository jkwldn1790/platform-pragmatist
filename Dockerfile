FROM node:24.24.0-alpine@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4 AS build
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
