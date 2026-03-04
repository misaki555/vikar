# docker-compose.yml – Explained

Docker Compose defines and runs all the services (containers) that make up the VikarMatch application.
Running `docker compose up` starts all of them together in the right order.

---

## How the services connect

```
Internet
    │
    ▼
 :80 nginx  ──── /api/  ──────► backend:8080
    │        ──── /hubs/ ──────► backend:8080 (WebSocket)
    │        ──── /      ──────► frontend:80
    │
backend ────────────────────────► db:5432
        ────────────────────────► redis:6379
```

Only **nginx** is reachable from the internet (port 80).
Everything else communicates internally — the database and Redis are never exposed.

---

## Syntax explanation

### Environment variable syntax

```yaml
${VARIABLE_NAME:-default}     # Use value from .env, or "default" if missing
${VARIABLE_NAME:?error msg}   # Use value from .env, or CRASH with error message (required)
```

### `__` double underscore in env vars

```yaml
ConnectionStrings__DefaultConnection: "..."
```
ASP.NET Core reads this as nested JSON:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "..."
  }
}
```
So environment variables override values from `appsettings.json`.

---

## Service: `db` — PostgreSQL database

```yaml
db:
  image: postgis/postgis:16-3.4
```
Uses PostgreSQL 16 with the PostGIS extension built in.
PostGIS adds support for geographic data types and queries (needed for matching substitutes by location).

```yaml
  restart: unless-stopped
```
Auto-restart the container if it crashes or the server reboots.
Does NOT restart if you manually ran `docker compose stop`.

```yaml
  environment:
    POSTGRES_USER: ${POSTGRES_USER:-vikar}
    POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD in .env}
    POSTGRES_DB: ${POSTGRES_DB:-vikar}
```
These three variables are read by the PostgreSQL image on **first startup** to create:
- A user called `vikar`
- A database called `vikar`
- A password from your `.env` file (required — no default)

> After the first startup, changing these has no effect. The data is already on the volume.

```yaml
  volumes:
    - pgdata:/var/lib/postgresql/data
```
Stores all database data in a Docker-managed volume called `pgdata`.
Without this, **all data is deleted** every time the container restarts.

```yaml
  ports:
    - "5432:5432"
```
Exposes PostgreSQL to your laptop on port 5432.
Format: `"HOST_PORT:CONTAINER_PORT"`
This allows `dotnet run` on your laptop to connect to the database.

> **On the server this line should be removed** — only containers need to reach the database, not the internet.

```yaml
  healthcheck:
    test: ["CMD-SHELL", "pg_isready -U vikar"]
    interval: 5s
    timeout: 5s
    retries: 5
```
Every 5 seconds Docker runs `pg_isready` inside the container to check if PostgreSQL is accepting connections.
The backend service will not start until this check passes — preventing startup crashes.

---

## Service: `redis` — Cache

```yaml
redis:
  image: redis:7-alpine
```
Redis 7 on Alpine Linux. Alpine is a minimal Linux (~5MB) — makes the image small and fast to download.

```yaml
  healthcheck:
    test: ["CMD", "redis-cli", "ping"]
```
Sends a `PING` command to Redis every 5 seconds.
Redis responds with `PONG` when healthy.
Same pattern as `db` — backend waits for this before starting.

No `ports` here — Redis is only accessed internally by the backend container.

---

## Service: `backend` — ASP.NET Core API

```yaml
backend:
  build: ./backend/Vikar.Api
```
Builds a Docker image from the `Dockerfile` in `backend/Vikar.Api/`.
Does NOT use a pre-built image — it compiles your C# code inside Docker.

```yaml
  environment:
    ASPNETCORE_ENVIRONMENT: ${ASPNETCORE_ENVIRONMENT:-Production}
```
Tells ASP.NET Core which environment it's in.
- `Production` → loads `appsettings.json`
- `Development` → loads `appsettings.json` + `appsettings.Development.json`

```yaml
    ConnectionStrings__DefaultConnection: "Host=db;Port=5432;..."
```
`Host=db` uses Docker's internal DNS — the name `db` resolves to the database container's IP automatically.
This overrides the connection string in `appsettings.json`.

```yaml
    ConnectionStrings__Redis: "redis:6379"
```
Same idea — `redis` resolves to the Redis container internally.

```yaml
    Jwt__Secret: ${JWT_SECRET:?Set JWT_SECRET in .env}
    Jwt__Issuer: ${JWT_ISSUER:-VikarMatch}
    Jwt__Audience: ${JWT_AUDIENCE:-VikarMatch}
```
JWT settings for authentication. Secret is required (no default).
These override the values in `appsettings.json`.

```yaml
  depends_on:
    db:
      condition: service_healthy
    redis:
      condition: service_healthy
```
Docker starts the backend **only after** both `db` and `redis` have passed their health checks.
Without this, the backend would crash on startup because the database isn't ready yet.

No `ports` here — the backend is not directly exposed to the internet.
All traffic goes through nginx.

---

## Service: `frontend` — React app

```yaml
frontend:
  build: ./frontend
```
Builds a Docker image from the `Dockerfile` in `frontend/`.
Stage 1: runs `npm run build` (compiles React to static HTML/JS/CSS)
Stage 2: serves the output with nginx on port 80

No `ports` — only the nginx reverse proxy talks to this container.
No `environment` — the React app has no secrets (all API calls go through nginx to the backend).

---

## Service: `nginx` — Reverse proxy

```yaml
nginx:
  image: nginx:alpine
```
Uses the official nginx image directly — no build step needed.

```yaml
  ports:
    - "80:80"
```
The **only** port exposed to the outside world.
All web traffic enters here and gets routed to the right container.

```yaml
  volumes:
    - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
```
Mounts your `nginx/nginx.conf` file into the container.
`:ro` = read-only (the container cannot modify the file).
This means you can update nginx config without rebuilding the Docker image — just run `docker compose restart nginx`.

```yaml
  depends_on:
    - backend
    - frontend
```
Wait for backend and frontend containers to exist before starting nginx.
Note: no `condition: service_healthy` here — nginx just needs the containers to be running.

---

## Bottom: Volumes

```yaml
volumes:
  pgdata:
```
Declares the named volume `pgdata` used by the `db` service.
Docker manages where this is stored on disk.

| Command | What happens to `pgdata` |
|---------|--------------------------|
| `docker compose down` | Volume is **kept** — data survives |
| `docker compose down -v` | Volume is **deleted** — all data lost |
| `docker compose restart db` | Volume is **kept** — data survives |

---

## Startup order

```
1. db     → starts first, waits until PostgreSQL is healthy
2. redis  → starts in parallel with db, waits until Redis is healthy
3. backend → starts after db AND redis are healthy
4. frontend → starts in parallel with backend (no dependency)
5. nginx  → starts after backend AND frontend exist
```

## Common commands

```bash
# Start everything
docker compose up -d --build

# Start only infrastructure (for local development)
docker compose up -d db redis

# Stop everything (keep data)
docker compose down

# Stop everything and delete all data
docker compose down -v

# Rebuild and restart one service
docker compose up -d --build backend

# View logs
docker compose logs -f backend
```
