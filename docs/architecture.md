# Architecture

## Cible
- **frontend/** React (Vite, TS, Tailwind v4, React Router, Axios). Consomme `/api` (proxy Vite en dev).
- **backend/** Express (API REST JSON), validation Zod, Prisma ORM, PostgreSQL Neon.
- **DB** Neon PostgreSQL, migrations Prisma + SQL versionné.

## Couches backend
`routes -> middlewares(validate/auth/rateLimit) -> controllers -> services -> prisma`

- `controllers`: HTTP uniquement.
- `services`: règles métier (calcul totaux, transitions de statut, transactions).
- `validators`: schémas Zod.
- `middlewares`: auth JWT cookie, RBAC, erreurs, rate limit.

## Frontend
- `pages/` routes (client + admin).
- `layouts/AdminLayout` (garde auth, nav).
- `services/api.ts` client Axios central.
- `contexts/CartContext` panier local (UI) ; la commande réelle est créée serveur.
- `utils/format.ts` formatage FCFA/images.

## Décisions métier validées
- Paiement déclaratif (Espèces / Mobile Money), sans PSP.
- Commande invité + suivi par code/téléphone.
- Statut commande piloté par admin, historisé (`order_status_events`).
- Neon préparé via `.env.example` (pas de secret commité).

## Parité legacy
Routes client: `/`, `/carte`, `/plat/:id`, `/commande`, `/suivi/:code`, `/reserver`.
Routes admin: `/admin/connexion`, `/admin`, `/admin/commandes`, `/admin/plats`, `/admin/categories`, `/admin/reservations`, `/admin/avis`, `/admin/bannieres`, `/admin/parametres`.
