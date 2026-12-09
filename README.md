# Vlog IT

Vlogging platform thing

## Technologies used:

**Frontend**: React.js, CSS, React Router

**Backend**: Express.js, Mongoose, jsonwebtoken, bcryptjs, multer, CORS, dotenv

**Database**: MongoDB

**Infra**: Docker & Docker Compose

## Implementation summary:

- Authentication implemented with `jsonwebtoken`
- Hashed passwords with `bcryptjs`
- Multer for video uploads

## Usage:
- Copy `.env.example` into `.env`: `cp .env.example .env`
- Add a jsonwebtoken key in `.env` (or just generate one: `openssl rand -hex 64`)
- Run `docker compose up` (Append `-d` for detached mode)
- Open `http://localhost:5173/`
- Run `docker compose down` to stop
