# Build stage
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
## Use Vite's default output directory (`dist`) as the build artifact
COPY --from=build /app/dist /usr/share/nginx/html

# Use a production nginx config that serves the static files and provides
# a simple health endpoint. This prevents nginx from proxying to a dev
# Vite server in production which would cause 502/503 responses.
COPY nginx.prod.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
