# Docker

This project includes a multi-stage `Dockerfile` and `compose.yaml` for local or hosted container runs.

## Prerequisites

- Docker and Docker Compose
- A local `.env` file with Firebase, Genkit, and Resend values (see `.env.example`)

## Build and run

```bash
docker compose up --build
```

The app listens on port `3000`.

## Notes

- The image uses `npm ci`, so `package-lock.json` must stay in sync with `package.json`.
- Pass required environment variables through Compose or your host's secret store.
- Do not bake API keys into the image.
