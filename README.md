# Vikar

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Backend    | ASP.NET Core 8                    |
| ORM        | Entity Framework Core + Migrations|
| Database   | PostgreSQL 16                     |
| Real-time  | SignalR                           |
| Cache      | Redis                             |
| Security   | ASP.NET Identity + JWT            |
| Frontend   | React + TypeScript                |
| Deployment | Docker                            |

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 20+](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/)

## Getting Started

### 1. Clone the repo

```bash
git clone <repo-url>
cd vikar
```

### 2. Start infrastructure (PostgreSQL + Redis)

```bash
docker compose up -d
```

### 3. Run the backend

```bash
cd backend/Vikar.Api
dotnet restore
dotnet ef database update
dotnet run
```

### 4. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

## Project Structure

```
vikar/
├── backend/          # ASP.NET Core 8 API
├── frontend/         # React + TypeScript SPA
├── docs/             # Documentation
├── docker-compose.yml
├── .editorconfig
└── .gitignore
```

## Git Workflow

We use **feature branches** with pull requests:

1. Create a branch from `main`: `git checkout -b feature/your-feature`
2. Make your changes and commit
3. Push and open a Pull Request on GitHub
4. Get at least one review before merging
5. Merge via **Squash and merge** to keep history clean

### Branch naming

- `feature/short-description` - new features
- `fix/short-description` - bug fixes
- `chore/short-description` - tooling, config, deps
