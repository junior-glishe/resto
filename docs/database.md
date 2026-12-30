# Base de données (PostgreSQL / Neon)

## Dictionnaire (résumé)
- `users` : comptes admin/staff (username unique, password_hash Argon2id, role, is_active).
- `sessions` : refresh tokens hashés, expiration, révocation, métadonnées IP/UA.
- `categories` : catégories de la carte (`is_system` protège "Tout").
- `dishes` : plats (FK category, prix CFA entier, image URL/data, soft delete `deleted_at`).
- `banners` : bannières hero (titre HTML contrôlé admin).
- `site_settings` : promo_percent, delivery_fee_cfa, step_duration_ms.
- `customers` : identité invitée (nom + téléphone normalisé, unique composé).
- `orders` : commande (code public, mode, statut, montants calculés serveur, snapshot adresse/note).
- `order_items` : lignes de commande (snapshot nom/prix/quantité/image ; FK plat nullable `ON DELETE SET NULL`).
- `order_status_events` : historique des changements de statut (qui, quand, de/vers).
- `payments` : paiement déclaratif (CASH/MOBILE_MONEY, PENDING/CONFIRMED/FAILED/REFUNDED).
- `reservations` : réservation (statut PENDING/CONFIRMED/REFUSED/CANCELLED).
- `reviews` : avis (note 1-5, FK plat).
- `audit_logs` : journal d’actions sensibles.

## Relations
- users 1-N sessions, 1-N order_status_events, 1-N audit_logs.
- categories 1-N dishes.
- dishes 1-N order_items, 1-N reviews.
- customers 1-N orders, 1-N reservations.
- orders 1-N order_items, 1-N payments, 1-N order_status_events.

## Intégrité
- UUID PK, FK avec `RESTRICT` sur références métier/historiques, `CASCADE` sur dépendances techniques (sessions/items/events/reviews), `SET NULL` pour auteur/plat supprimé.
- CHECK: prix/montants >=0, quantité>0, note 1..5, promo 0..100.
- Index: codes publics uniques, phone_normalized, status+date, clés étrangères.

## Scripts
- Prisma: `backend/prisma/schema.prisma`, migration SQL `backend/prisma/migrations/20261225000000_init/migration.sql`.
- Seed: `backend/prisma/seed.js` (admin par défaut depuis env + settings + catégorie Tout + bannières).

## ERD (texte)
Customer --< Order --< OrderItem >-- Dish >-- Category
Order --< Payment
Order --< OrderStatusEvent >-- User
Customer --< Reservation
Dish --< Review
User --< Session
User --< AuditLog
