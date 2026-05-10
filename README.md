# VikarMatch

A substitute management platform for Danish municipal childcare (dagpleje). Supervisors can manage daily substitute scheduling, track absences, and coordinate staff coverage across multiple childcare houses in real time.

Built as part of **62595 — Full Stack Development** at DTU.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [User Roles](#user-roles)
- [Prerequisites](#prerequisites)
- [Local Development](#local-development)
- [Environment Variables](#environment-variables)
- [Database Migrations](#database-migrations)
- [Production Deployment](#production-deployment)
- [Default Credentials](#default-credentials)
- [API Overview](#api-overview)
- [Project Structure](#project-structure)
- [Git Workflow](#git-workflow)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | ASP.NET Core 8 (C#) |
| ORM | Entity Framework Core + Migrations |
| Database | PostgreSQL 16 + PostGIS |
| Real-time | SignalR (WebSockets) |
| Cache / Backplane | Redis 7 |
| Authentication | ASP.NET Identity + JWT Bearer tokens |
| Frontend | React 19 + TypeScript (Vite) |
| Containerization | Docker + Docker Compose |
| Reverse Proxy | Nginx |

---

## Architecture

```
Browser
  │
  └─▶ Nginx :80 (reverse proxy)
        ├─▶ /           → Frontend container (React SPA)
        ├─▶ /api/*      → Backend container :8080 (prefix stripped)
        └─▶ /hubs/*     → Backend container :8080 (WebSocket)

Backend
  ├─▶ PostgreSQL 16 (EF Core)
  └─▶ Redis 7 (SignalR backplane)
```

All services run in Docker containers orchestrated by Docker Compose. PostgreSQL and Redis are never exposed to the internet — only Nginx on port 80 is publicly accessible.

---

## User Roles

| Role | Description |
|---|---|
| **Admin** | Creates users and manages houses |
| **Supervisor** | Manages daily substitute scheduling and approves absences |
| **Staff** | Regular childcare worker — reports absences and views own schedule |
| **Substitute** | Substitute worker — marks availability and receives shift assignments |

---

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 20+](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/)
- [EF Core CLI](https://learn.microsoft.com/en-us/ef/core/cli/dotnet): `dotnet tool install --global dotnet-ef`

---

## Local Development

### 1. Clone the repository

```bash
git clone https://github.com/misaki555/vikar.git
cd vikar
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and fill in the required values (see [Environment Variables](#environment-variables)).

Create `backend/Vikar.Api/appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=vikar;Username=vikar;Password=vikar_dev",
    "Redis": "localhost:6379"
  },
  "Jwt": {
    "Secret": "local_dev_secret_minimum_32_characters_long",
    "Issuer": "VikarMatch",
    "Audience": "VikarMatch"
  }
}
```

### 3. Start database and Redis

```bash
docker compose up -d db redis
```

### 4. Apply database migrations

```powershell
cd backend/Vikar.Api
$env:ASPNETCORE_ENVIRONMENT="Development"
dotnet ef database update
```

### 5. Run the backend

```powershell
cd backend/Vikar.Api
$env:ASPNETCORE_ENVIRONMENT="Development"
dotnet run
```

Backend runs at: `http://localhost:5002`  
Swagger UI: `http://localhost:5002/swagger`

### 6. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## Environment Variables

Copy `.env.example` to `.env` and fill in all values:

```env
# Database
POSTGRES_USER=vikar
POSTGRES_PASSWORD=your_strong_password
POSTGRES_DB=vikar

# Backend
ASPNETCORE_ENVIRONMENT=Production

# JWT
JWT_SECRET=minimum_32_random_characters_here
JWT_ISSUER=VikarMatch
JWT_AUDIENCE=VikarMatch

# Email (Gmail SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USERNAME=your_email@gmail.com
EMAIL_PASSWORD=your_16_char_app_password
EMAIL_FROM=your_email@gmail.com
```

> **Note:** Never commit `.env` to git. It is listed in `.gitignore`.

> **Gmail App Password:** Requires 2-Step Verification enabled. Generate at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).

---

## Database Migrations

Migrations are always generated locally and applied manually — never automatically on startup.

### Create a new migration

```powershell
cd backend/Vikar.Api
$env:ASPNETCORE_ENVIRONMENT="Development"
dotnet ef migrations add YourMigrationName
```

### Apply locally

```powershell
dotnet ef database update
```

### Apply to production

```bash
# On your local machine — generate SQL script
dotnet ef migrations script --output migration.sql

# Transfer to server
scp migration.sql user@xxx.xxx.xxx.xx:~/vikar/

# On the server — apply to production database
cat migration.sql | docker-compose exec -T db psql -U vikar -d vikar
```

---

## Production Deployment

**Server:** (Debian 12, DTU VM)

### First-time setup

```bash
ssh user@xxx.xxx.xxx.xx
cd vikar
cp .env.example .env
nano .env          # fill in all values
```

### Deploy

```bash
ssh user@YOUR_SERVER_IP
cd ~/vikar
git pull
docker-compose build --no-cache backend   # if backend changed
docker-compose build --no-cache frontend  # if frontend changed
docker-compose up -d
```

### Verify

```bash
docker-compose ps                  # all containers should be Up
docker-compose logs -f backend     # check for errors
curl http://localhost/health       # should return healthy
```

### Useful commands

```bash
# View logs
docker-compose logs -f backend
docker-compose logs nginx

# Restart a service
docker-compose restart backend

# Reset database (WARNING: deletes all data)
docker-compose down -v
docker-compose up -d
```

---

## Default Credentials

A default admin user is seeded on first startup:

| Field | Value |
|---|---|
| Email | `admin@vikar.dk` |
| Password | `Admin123!` |
| Role | Admin |

> **Important:** Change this password immediately after the first login in production.

---

## API Overview

All endpoints are prefixed with `/api` by Nginx. Backend routes omit this prefix.

| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | `/auth/login` | Public | Login and receive JWT |
| POST | `/auth/register` | Admin | Create a new user (sends invite email) |
| POST | `/auth/set-password` | Public | Set password via invite token |
| GET | `/houses` | Admin, Supervisor | List all houses |
| POST | `/houses` | Admin, Supervisor | Create a house |
| GET | `/users` | Admin, Supervisor | List all users |
| PUT | `/users/{id}` | Admin, Supervisor | Update user / assign house |
| GET | `/shifts` | Authorized | Get shifts for a week |
| POST | `/shifts` | Admin, Supervisor | Create a shift |
| PATCH | `/staff/shifts/{id}/hours` | Admin, Supervisor | Update shift hours |
| POST | `/absences` | Staff, Substitute | Report absence |
| PATCH | `/absences/{id}/approve` | Supervisor | Approve absence |
| GET | `/health` | Public | Health check (DB + Redis) |

Real-time notifications are delivered via SignalR at `/hubs/notifications`.

---

## Project Structure

```
vikar/
├── backend/
│   └── Vikar.Api/
│       ├── Controllers/       # REST endpoints
│       ├── Models/            # EF Core entities
│       ├── DTOs/              # Request / response shapes
│       ├── Data/              # AppDbContext + Migrations
│       ├── Services/          # Business logic (email etc.)
│       ├── Hubs/              # SignalR NotificationHub
│       └── Program.cs         # Startup + DI configuration
│
├── frontend/
│   └── src/
│       ├── pages/             # Full page components
│       ├── components/        # Reusable UI components
│       ├── services/          # Axios API client
│       ├── types/             # TypeScript interfaces
│       └── App.tsx            # Router + PrivateRoute
│
├── nginx/
│   └── nginx.conf             # Reverse proxy configuration
├── docs/                      # Project documentation
├── docker-compose.yml         # All 5 services
├── .env.example               # Environment variable template
└── vikar.sln                  # Visual Studio solution
```

---

## Git Workflow

We use **feature branches** with pull requests into `main`.

```bash
# Start a new feature
git checkout -b feature/your-feature

# Commit and push
git add .
git commit -m "feat: describe your change"
git push origin feature/your-feature

# Open a Pull Request on GitHub
# Get at least one review before merging
# Merge via Squash and merge
```

### Branch naming

| Prefix | Use case |
|---|---|
| `feature/` | New features |
| `fix/` | Bug fixes |
| `chore/` | Config, tooling, dependencies |
