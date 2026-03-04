# VikarMatch – Project Structure Guide

## Getting Started

### 1. Install these tools (once)

| Tool | Download | Purpose |
|------|----------|---------|
| Git | https://git-scm.com | Version control |
| .NET 8 SDK | https://dotnet.microsoft.com/download/dotnet/8.0 | Run the backend |
| Node.js 20+ | https://nodejs.org | Run the frontend (`npm` is included) |
| Docker Desktop | https://www.docker.com/products/docker-desktop | Run PostgreSQL and Redis |

### 2. Clone the repo

```bash
git clone https://github.com/misaki555/vikar.git
cd vikar
```

### 3. Create a `.env` file in the root folder

Create a file called `.env` with this content (copy as-is for local dev):

```
POSTGRES_USER=vikar
POSTGRES_PASSWORD=vikar_dev
POSTGRES_DB=vikar
ASPNETCORE_ENVIRONMENT=Development
JWT_SECRET=DevOnly_SuperSecret_Key_That_Is_At_Least_32_Characters!
JWT_ISSUER=VikarMatch
JWT_AUDIENCE=VikarMatch
```

### 4. Start the database and Redis

Open a terminal in the project root and run:

```bash
docker compose up -d db redis
```

Docker Desktop must be running for this to work.

### 5. Run the backend

Open a new terminal:

```bash
cd backend/Vikar.Api
dotnet run
```

Backend is now running at `http://localhost:5002`

### 6. Run the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend is now running at `http://localhost:5173`

### 7. Open the app

Go to `http://localhost:5173` in your browser.
You should see **Hello World!** with **Backend: connected**.



## _________________________________________________________________
## Running and pull on SERVER

### First time setup on server(DONE)

```bash
# 1. SSH into the server
ssh user@130.225.170.64

# 2. Go into the project folder
cd vikar

# 3. Create .env with production values (only once)
cp .env.example .env
nano .env   # fill in POSTGRES_PASSWORD and JWT_SECRET, then Ctrl+X → Y → Enter

# 4. Build and start all services
docker-compose up -d --build
```

### Updating the server after new commits

```bash
# 1. SSH into the server
ssh user@130.225.170.64

# 2. Go into the project folder
cd vikar

# 3. Pull latest code from GitHub
git pull

# 4. Rebuild and restart all services
docker-compose up -d --build
```

### Useful server commands

```bash
# See if all services are running
docker-compose ps

# See live logs (Ctrl+C to stop)
docker-compose logs -f

# See logs for one service only
docker-compose logs backend
docker-compose logs nginx

# Restart a single service (e.g. after config change)
docker-compose restart nginx

# Stop everything
docker-compose down
```


## Directory Overview

```
vikar/
├── backend/Vikar.Api/        ← ASP.NET Core 8 Web API (like a Spring Boot app)
├── frontend/                  ← React + TypeScript SPA (like a separate frontend project)
├── nginx/                     ← Reverse proxy config (like Apache/Nginx in front of Tomcat)
├── docs/                      ← Documentation
├── docker-compose.yml         ← Orchestrates all services (db, redis, backend, frontend, nginx)
├── docker-compose.override.yml← Local dev overrides (exposes db/redis ports, not committed)
├── .env.example               ← Template for environment variables
├── .env                       ← Actual secrets (not committed, each dev creates their own)
├── .gitignore                 ← Files excluded from Git
├── .editorconfig              ← Shared editor formatting rules
├── vikar.sln                  ← Visual Studio solution file
└── README.md                  ← Getting started guide
```

---

## Backend – `backend/Vikar.Api/`

This is the Web API. If you know **Spring Boot**, the structure maps directly:

```
Vikar.Api/
├── Program.cs                 ← App startup & config
├── Vikar.Api.csproj           ← Project file with dependencies
├── appsettings.json           ← Production config
├── appsettings.Development.json ← Local dev config
├── Dockerfile                 ← How to build the Docker image
│
├── Controllers/               ← REST API endpoints
│   └── HealthController.cs
│
├── Data/                      ← Database context & config
│   └── AppDbContext.cs
│
├── Hubs/                      ← SignalR real-time hubs
│   └── NotificationHub.cs
│
└── Properties/
    └── launchSettings.json    ← Local run settings (port, env)
```

### Parallel with Spring Boot / Java

| ASP.NET Core (C#)                  | Spring Boot (Java)                     | Purpose                              |
|------------------------------------|----------------------------------------|--------------------------------------|
| `Program.cs`                       | `Application.java` + `@SpringBootApplication` | App entry point, service registration |
| `appsettings.json`                 | `application.properties` / `application.yml` | Configuration                        |
| `appsettings.Development.json`     | `application-dev.properties`           | Environment-specific config          |
| `Vikar.Api.csproj` (NuGet)        | `pom.xml` (Maven) / `build.gradle`    | Dependencies & build config          |
| `Controllers/`                     | `@RestController` classes              | REST API endpoints                   |
| `Data/AppDbContext.cs`             | JPA `EntityManager` + `@Entity` classes | Database access layer (ORM)         |
| `Hubs/` (SignalR)                  | Spring WebSocket / STOMP               | Real-time communication              |
| `[Authorize]` attribute            | `@PreAuthorize` / Spring Security      | Endpoint authorization               |
| `[HttpGet]`, `[HttpPost]`          | `@GetMapping`, `@PostMapping`          | HTTP method routing                  |
| Dependency Injection (built-in)    | `@Autowired` / Spring DI              | Service injection                    |

### Where to put backend code

| You want to...                        | Create files in...         | Example filename              |
|---------------------------------------|----------------------------|-------------------------------|
| Add a new API endpoint                | `Controllers/`             | `ShiftController.cs`          |
| Add a database model/entity           | `Models/`                  | `Shift.cs`                    |
| Add DTOs (data transfer objects)      | `DTOs/`                    | `ShiftDto.cs`                 |
| Add business logic / services         | `Services/`                | `ShiftService.cs`             |
| Add service interfaces                | `Services/`                | `IShiftService.cs`            |
| Add real-time hub methods             | `Hubs/`                    | `NotificationHub.cs`          |
| Add middleware (logging, error handling)| `Middleware/`             | `ExceptionMiddleware.cs`      |
| Add database seed data                | `Data/`                    | `SeedData.cs`                 |
| Add EF Core configurations            | `Data/Configurations/`     | `ShiftConfiguration.cs`       |

Typical backend file structure when the project grows:

```
Vikar.Api/
├── Controllers/
│   ├── AuthController.cs          ← Login, register
│   ├── ShiftController.cs         ← CRUD for shifts
│   ├── SubstituteController.cs    ← Substitute management
│   └── FacilityController.cs      ← Facility management
│
├── Models/
│   ├── Substitute.cs              ← Entity (like @Entity in JPA)
│   ├── Facility.cs
│   ├── Shift.cs
│   └── Absence.cs
│
├── DTOs/
│   ├── LoginRequest.cs
│   ├── ShiftDto.cs
│   └── SubstituteDto.cs
│
├── Services/
│   ├── IShiftService.cs           ← Interface (like a Java interface)
│   ├── ShiftService.cs            ← Implementation
│   ├── IMatchingService.cs
│   └── MatchingService.cs
│
├── Data/
│   ├── AppDbContext.cs             ← Database context
│   ├── SeedData.cs                ← Initial data
│   └── Configurations/
│       └── ShiftConfiguration.cs  ← Fluent API config (like JPA annotations)
│
├── Hubs/
│   └── NotificationHub.cs
│
└── Middleware/
    └── ExceptionMiddleware.cs
```

---

## Frontend – `frontend/`

```
frontend/
├── index.html                 ← Single HTML entry point
├── package.json               ← Dependencies (like pom.xml for JS)
├── vite.config.ts             ← Build tool config + dev proxy
├── tsconfig.json              ← TypeScript compiler config
│
├── public/                    ← Static files (served as-is)
│
└── src/
    ├── main.tsx               ← App entry point (renders into index.html)
    ├── App.tsx                ← Root React component
    ├── App.css                ← Root styles
    │
    └── services/
        └── api.ts             ← Axios HTTP client (base URL, interceptors)
```

### Where to put frontend code

| You want to...                        | Create files in...           | Example filename              |
|---------------------------------------|------------------------------|-------------------------------|
| Add a new page                        | `src/pages/`                 | `LoginPage.tsx`               |
| Add a reusable UI component           | `src/components/`            | `ShiftCard.tsx`               |
| Add API call functions                | `src/services/`              | `shiftService.ts`             |
| Add TypeScript types/interfaces       | `src/types/`                 | `shift.ts`                    |
| Add React context/state               | `src/context/`               | `AuthContext.tsx`              |
| Add route definitions                 | `src/`                       | `Router.tsx`                  |
| Add custom hooks                      | `src/hooks/`                 | `useAuth.ts`                  |

Typical frontend file structure when the project grows:

```
src/
├── main.tsx
├── App.tsx
├── Router.tsx                     ← Route definitions
│
├── pages/
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   ├── ShiftListPage.tsx
│   └── ShiftDetailPage.tsx
│
├── components/
│   ├── Navbar.tsx
│   ├── ShiftCard.tsx
│   └── LoadingSpinner.tsx
│
├── services/
│   ├── api.ts                     ← Axios base client
│   ├── authService.ts             ← Login, register, token storage
│   └── shiftService.ts            ← getShifts(), createShift(), etc.
│
├── types/
│   ├── shift.ts                   ← interface Shift { ... }
│   └── user.ts                    ← interface User { ... }
│
├── context/
│   └── AuthContext.tsx             ← Provides logged-in user to all components
│
└── hooks/
    └── useAuth.ts                 ← Custom hook for auth state
```

---

## Database Migrations – EF Core vs. JPA/Flyway

Migrations track database schema changes in code, so the whole team stays in sync.

### Spring Boot (Java) approach

In Java you might use **Flyway** or **Liquibase**:
- You write SQL migration files manually: `V1__create_users.sql`, `V2__add_shifts.sql`
- They run in order on app startup
- Schema changes = new SQL files

### ASP.NET Core (EF Core) approach

EF Core **generates** migrations from your C# model classes:

```
# 1. You change a model class (e.g., add a property to Shift.cs)

# 2. Generate a migration (like Flyway but auto-generated)
dotnet ef migrations add AddShiftPriority

# 3. Apply it to the database
dotnet ef database update
```

This creates files in a `Migrations/` folder:

```
Data/
├── Migrations/
│   ├── 20260225_InitialCreate.cs           ← First migration (Identity tables + PostGIS)
│   ├── 20260301_AddShiftAndFacility.cs     ← Second migration
│   └── AppDbContextModelSnapshot.cs        ← Current schema snapshot
```

### Side-by-side comparison

| Task                              | EF Core (C#)                              | Flyway/JPA (Java)                          |
|-----------------------------------|-------------------------------------------|--------------------------------------------|
| Define a table                    | Create a C# class + DbSet in DbContext    | Create a `@Entity` class                   |
| Generate migration                | `dotnet ef migrations add Name`           | Write `V1__name.sql` manually (Flyway)     |
| Apply migration                   | `dotnet ef database update`               | Runs on startup (Flyway) or `mvn flyway:migrate` |
| Rollback                          | `dotnet ef database update PreviousName`  | `flyway undo` (paid) or manual rollback SQL |
| Migration files                   | Auto-generated C# code                    | Hand-written SQL files                     |
| Schema source of truth            | C# model classes                          | SQL files (Flyway) or `@Entity` (JPA/Hibernate auto-DDL) |

### Key commands for EF Core migrations

```bash
# Install the EF tool (once)
dotnet tool install --global dotnet-ef

# Create a migration after changing models
dotnet ef migrations add MigrationName

# Apply pending migrations to the database
dotnet ef database update

# See pending migrations
dotnet ef migrations list

# Generate SQL script instead of applying directly
dotnet ef migrations script

# Remove the last migration (if not yet applied)
dotnet ef migrations remove
```

All commands run from the `backend/Vikar.Api/` directory.

---

## Docker & Deployment

```
nginx/nginx.conf               ← Reverse proxy rules
docker-compose.yml             ← All services for production
docker-compose.override.yml    ← Local dev overrides (not committed)
backend/Vikar.Api/Dockerfile   ← Backend Docker image (multi-stage)
frontend/Dockerfile            ← Frontend Docker image (multi-stage)
```

### How the services connect in production

```
Browser → :80 nginx
               │
               ├── /           → frontend container (React static files)
               ├── /api/       → backend container (ASP.NET Core API)
               ├── /hubs/      → backend container (SignalR WebSocket)
               ├── /swagger    → backend container (API docs)
               └── /health     → backend container (health check)

backend → db (PostgreSQL + PostGIS)
        → redis (cache)
```

### Local development (no Docker for app code)

```
Browser → localhost:5173 (Vite dev server)
               │
               ├── /           → React app (hot reload)
               ├── /api/       → Vite proxy → localhost:5002 (dotnet run)
               └── /hubs/      → Vite proxy → localhost:5002

dotnet run → localhost:5432 (Docker: PostgreSQL)
           → localhost:6379 (Docker: Redis)
```

---

## Config Files Cheat Sheet

| File                             | What it does                                    | Committed? |
|----------------------------------|-------------------------------------------------|------------|
| `docker-compose.yml`            | Defines all Docker services                     | Yes        |
| `docker-compose.override.yml`   | Local dev port overrides                        | No         |
| `.env.example`                  | Template for required env vars                  | Yes        |
| `.env`                          | Actual secrets (passwords, JWT key)             | No         |
| `appsettings.json`              | Backend config (production defaults)            | Yes        |
| `appsettings.Development.json`  | Backend config (local dev overrides)            | No         |
| `vite.config.ts`                | Frontend build tool + dev proxy                 | Yes        |
| `package.json`                  | Frontend dependencies + scripts                 | Yes        |
| `Vikar.Api.csproj`              | Backend dependencies                            | Yes        |
| `.editorconfig`                 | Shared code formatting rules                    | Yes        |
| `.gitignore`                    | Files excluded from Git                         | Yes        |
