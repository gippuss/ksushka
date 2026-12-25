FROM node:24-alpine
WORKDIR /app
COPY server.mjs test.JPG letter.html ./
COPY public ./public
COPY photos ./photos
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]
