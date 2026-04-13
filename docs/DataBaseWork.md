
## Open and use DataBase directly

docker exec -it vikar-db-1 psql -U vikar -d vikar

Then:

\dt          -- list all tables
\d staff     -- show staff table structure
SELECT * FROM "AspNetUsers";  -- show all users

### Drop the database
1.  Docker has to run:
docker compose up -d db redis

2. cd backend/Vikar.Api
    $env:ASPNETCORE_ENVIRONMENT="Development"
    dotnet ef database drop
3. Delete everything inside Migrations/ folder
4. Verify db + redis are running:
    docker compose up -d db redis


### Reboot Database: 
cd backend/Vikar.Api
dotnet ef database drop
dotnet ef database update

## Adding a new migration

Do this when you add or change a model (new table, new column, rename, etc.).

### Steps

1. Make sure Docker is running:
```powershell
docker compose up -d db redis
```

2. Go to the backend folder:
```powershell
cd backend/Vikar.Api
$env:ASPNETCORE_ENVIRONMENT="Development"
```

3. Create the migration (replace `MigrationName` with something descriptive):
```powershell
dotnet ef migrations add MigrationName
```
Examples:
- `dotnet ef migrations add AddHouseTable`
- `dotnet ef migrations add AddNoteToShift`
- `dotnet ef migrations add RenameContractHours`

4. Apply to your local database:
```powershell
dotnet ef database update
```

5. Commit the migration files:
```powershell
git add .
git commit -m "Add migration: MigrationName"
git push
```

### After you push — teammates run:
```powershell
git pull
cd backend/Vikar.Api
dotnet ef database update
```

### Rules
- NEVER edit migration files manually — they are auto-generated
- ALWAYS run migrations from `backend/Vikar.Api` folder
- ALWAYS set `$env:ASPNETCORE_ENVIRONMENT="Development"` first
- If you made a mistake BEFORE running `database update`:
```powershell
dotnet ef migrations remove
```
- If you made a mistake AFTER running `database update` — create a new migration to fix it


