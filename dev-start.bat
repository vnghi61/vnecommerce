@echo off

echo Starting Go API server...
cd services\user
start "Go API" cmd /k "air"

echo Starting Next.js frontend...
cd ..\..\front-end
echo Installing dependencies and starting dev server...
start "Next.js" cmd /k "npm install && set NEXT_PUBLIC_API_URL=http://localhost:8081 && npm run dev"

echo Development environment started!
echo Go API: http://localhost:8081
echo Next.js: http://localhost:3000