Docker setup
------------

This repository includes a `Dockerfile` for the backend and a `docker-compose.yml` that runs both the backend and a Vite frontend (expected at `./frontend`).

Development (hot-reload)

1. Ensure you have a `frontend/` folder with a Vite app (package.json with `dev` script).
2. Start compose:

```bash
docker-compose up --build
```

- Backend dev server will be available at `http://localhost:3000` (proxied to container).
- Vite dev server will be available at `http://localhost:5173`.

Notes
- The `frontend` service sets `VITE_API_URL=http://backend:3000` so your frontend can point to the backend using `import.meta.env.VITE_API_URL`.
- For production, build the frontend and serve static assets with `nginx` or serve a built client from a simple static server. The current compose is tuned for development with host mounts and hot reload.
