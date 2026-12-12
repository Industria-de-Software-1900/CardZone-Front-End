# ---- Compilación de la web (Expo) ----
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# EXPO_PUBLIC_* se incrusta en el paquete al compilar (--build-arg).
# Vacío = las peticiones salen relativas (/api/v1/...) al dominio del front y nginx las
# reenvía al backend. No use "/" ni termine la URL en "/api": las rutas ya lo incluyen.
ARG EXPO_PUBLIC_API_URL=""
ENV EXPO_PUBLIC_API_URL=$EXPO_PUBLIC_API_URL
RUN npx expo export --platform web

# ---- Servidor estático ----
FROM nginx:1.27-alpine
# La imagen de nginx sustituye ${API_UPSTREAM} en las plantillas al arrancar.
COPY default.conf.template /etc/nginx/templates/default.conf.template
# Rellena ${NGINX_LOCAL_RESOLVERS} con los DNS del contenedor (necesario en Azure).
ENV NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
ENV API_UPSTREAM=http://cardzone-api
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
