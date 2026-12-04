FROM node:22-alpine

# Run as non-privileged
USER node

WORKDIR /backend

COPY --chown=node:node package*.json .
RUN npm install

COPY --chown=node:node . .

EXPOSE 8000

CMD ["npm", "run", "dev"]
