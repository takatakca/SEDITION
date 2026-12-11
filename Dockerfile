FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=8080
RUN npm install --no-save --package-lock=false pg@8.16.3
COPY public ./public
COPY server ./server
USER node
EXPOSE 8080
CMD ["node","server/app.mjs"]
