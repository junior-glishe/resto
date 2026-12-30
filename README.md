# Saveurs d’Afrique — Full Stack

Migration du site statique HTML/CSS/JS vers une application Full Stack.

## Structure
- `frontend/` : React + Vite + TypeScript + Tailwind CSS + React Router
- `backend/` : Node.js + Express + Prisma + PostgreSQL (Neon)
- `docs/` : architecture, base de données, API, sécurité
- `../` (racine) : fichiers legacy conservés (aucune suppression)

## Démarrage local
### 1) Backend
```bash
cd backend
cp .env.example .env
# Renseigner DATABASE_URL (Neon) et les secrets JWT
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```
API: http://localhost:4000

### 2) Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
App: http://localhost:5173

## Compte admin par défaut
Défini par `ADMIN_DEFAULT_USERNAME` / `ADMIN_DEFAULT_PASSWORD` dans `backend/.env` (à changer immédiatement).

## Tests
```bash
cd backend && npm test
cd frontend && npm run build
```
