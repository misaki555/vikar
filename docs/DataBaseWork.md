## Drop the database
1.  Docker has to run:
docker compose up -d db redis

2. 
cd backend/Vikar.Api
$env:ASPNETCORE_ENVIRONMENT="Development"
dotnet ef database drop

3. Delete everything inside Migrations/ folder
4.   Verify db + redis are running:

    docker compose up -d db redis
