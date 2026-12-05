# Build from the repo root:
#   docker build -f deploy/Dockerfile -t cv-website .
# or simply: docker compose -f deploy/docker-compose.yml up -d --build
FROM nginx:alpine

COPY deploy/nginx/cv.conf /etc/nginx/conf.d/default.conf
COPY deploy/nginx/cv-security-headers.conf /etc/nginx/snippets/cv-security-headers.conf
COPY cv-website/ /var/www/cv-website/

EXPOSE 80
