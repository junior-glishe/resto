# Sécurité

## Authentification
- Mots de passe hachés avec **Argon2id** (`argon2`).
- Connexion admin via JWT d’accès court (cookie `HttpOnly`) + refresh token rotatif (cookie `HttpOnly`), stocké hashé en base (`sessions.refresh_token_hash`).
- Déconnexion = révocation de session ; changement de mot de passe = révocation de toutes les sessions.
- Rate limiting sur `/api/auth/login` et `/api/*`.
- Aucun secret exposé au frontend ; `DATABASE_URL` uniquement côté backend.

## Autorisation (RBAC)
- Rôles `ADMIN` / `STAFF` (`users.role`).
- Middleware `requireAuth` + `requireRole('ADMIN')` sur toutes les routes `/api/admin/*`.
- Aucune confiance aux rôles envoyés par le client.

## API / entrées
- Validation Zod (`middlewares/validate.js`) sur body/query/params.
- Prisma ORM (requêtes paramétrées) : protection injection SQL.
- Helmet (CSP, headers), CORS strict (`FRONTEND_ORIGIN`), `express.json` limité à 2 Mo.
- Erreurs 500 sans fuite de détail en production.

## Données sensibles
- Jamais de mot de passe en clair. Jamais de carte bancaire/CVV.
- Paiements déclaratifs (Espèces / Mobile Money) : statut `PENDING` puis confirmation admin.
- Export/import legacy non réutilisé côté serveur ; les sauvegardes admin futures doivent exclure secrets.

## À compléter avant production
- HTTPS obligatoire (`COOKIE_SECURE=true`, `SameSite=strict/lax` selon domaine).
- CSP adaptée au domaine front, SRI si CDN conservés.
- Rotation des secrets JWT, journalisation d’audit (`audit_logs`).
- Sauvegardes Neon/PITR et politique de rétention.
