FROM node:22-alpine AS dev

# Run as non-privileged
USER node

WORKDIR /frontend

COPY --chown=node:node package*.json .
RUN npm install

COPY --chown=node:node . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
