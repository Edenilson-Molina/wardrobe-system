FROM node:22.23.4-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_VUE_APP_API_URL=http://localhost:5011
ARG VITE_ENCRYPTION_KEY=my-secret-key
ENV VITE_VUE_APP_API_URL=$VITE_VUE_APP_API_URL
ENV VITE_ENCRYPTION_KEY=$VITE_ENCRYPTION_KEY

RUN npm run build

FROM nginx:alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
