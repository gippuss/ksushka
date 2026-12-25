FROM node:24-alpine
WORKDIR /app
COPY server.mjs letter.html ./
COPY public ./public
COPY webphotos ./webphotos
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
