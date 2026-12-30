# API (REST)

Base: `/api`

## Public
- `GET /health`
- `GET /catalog` — catégories, plats actifs, bannières actives, réglages.
- `POST /orders` — créer commande (invité). Body: `{ fullName, phone, mode: DELIVERY|PICKUP, address?, note?, paymentMethod: CASH|MOBILE_MONEY, items:[{dishId, quantity}] }`
- `GET /orders/code/:code` — suivi commande.
- `GET /orders/track?phone=...` — historique par téléphone.
- `POST /reservations` — créer réservation.
- `POST /reviews` — créer avis.

## Auth admin
- `POST /auth/login` `{ username, password }` (cookie HttpOnly)
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me` (auth)
- `POST /auth/change-password` (auth)

## Admin (auth + rôle ADMIN)
- `GET /admin/stats/dashboard`
- `GET /admin/orders?status=&q=`
- `PATCH /admin/orders/:id/status` `{ status, note? }`
- `GET/POST/PUT/DELETE /admin/categories`
- `GET/POST/PUT/DELETE /admin/dishes`
- `GET/POST/PUT/DELETE /admin/banners`
- `GET/PATCH/DELETE /admin/reservations(/:id/status)`
- `GET/DELETE /admin/reviews/:id`
- `GET/PUT /admin/settings`
