FROM node:22-alpine AS dev

WORKDIR /frontend

RUN chown -R node:node /frontend

# Run as non-privileged
USER node

COPY --chown=node:node package*.json ./
RUN npm install

COPY --chown=node:node . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
