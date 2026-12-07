FROM node:22-alpine

WORKDIR /backend

RUN mkdir -p /backend/uploads/avatars /backend/uploads/videos \
    && chown -R node:node /backend

# Run as non-privileged
USER node

COPY --chown=node:node package*.json ./
RUN npm install

COPY --chown=node:node . .

EXPOSE 8000

CMD ["npm", "run", "dev"]
