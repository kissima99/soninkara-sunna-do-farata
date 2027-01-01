# SONINKARA SUNNA DO FARATA

Plateforme matrimoniale sérieuse pour la communauté soninké : profils vérifiés,
photo floutée par pudeur, messagerie privée et partage WhatsApp uniquement
lorsqu'il est mutuel.

## Stack

- **Front** : React 19 + Vite + TypeScript, React Router, TanStack Query, Tailwind CSS + shadcn/ui
- **Serveur** : Nitro (`server/`) — routes API dans `server/routes/api/`
- **Base de données** : Neon Postgres (`@neondatabase/serverless`), schéma dans `public`
- **Authentification** : Neon Auth (Better Auth), relayée par `server/routes/api/auth/[...all].ts`
- **Déploiement** : Vercel

## Variables d'environnement

À placer dans `.env.local` (jamais commité) et dans les variables d'environnement Vercel :

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | Chaîne de connexion Postgres (Neon, branche `development`) |
| `NEON_AUTH_BASE_URL` | URL de base de l'endpoint Neon Auth de la branche (se termine par `/auth`) |

Sans `NEON_AUTH_BASE_URL`, toutes les routes protégées répondent
`503 — Le service de connexion n'est pas configuré`.

## Base de données

Projet Neon `soninkara suna do farata`, branche `development`.

| Table | Contenu |
|---|---|
| `users` | Profil du membre (identité, critères, options de pudeur, `auth_user_id`) |
| `profile_photos` | Photo de profil en `bytea` (une par membre) |
| `messages` | Messagerie entre membres |
| `whatsapp_shares` | Consentements de partage WhatsApp (mutuel requis) |

L'authentification vit dans le schéma `neon_auth` (géré par Neon Auth). Les
origines autorisées sont dans `neon_auth.project_config.trusted_origins` :
sans le domaine courant dans cette liste, la connexion et l'inscription sont
refusées (« Invalid origin »).

## Commandes

```bash
pnpm dev                      # serveur de développement (aperçu Dyad)
pnpm build                    # build de production (client + serveur Nitro)
pnpm lint                     # ESLint
pnpm test                     # tests e2e Playwright (config Dyad)
```

## Sécurité — points à ne pas casser

- Toutes les routes `/api/*` (hors `/api/auth/*`) passent par `server/middleware/auth.ts` ;
  chaque handler revérifie la session et filtre par le profil courant.
- Aucun secret côté client : `DATABASE_URL` et `NEON_AUTH_BASE_URL` ne sont lus que dans `server/`.
- Les photos protégées (floutées ou visibles sur demande) ne sont servies qu'au
  propriétaire ou à un partage WhatsApp mutuel, avec `nosniff` + `CSP: sandbox`.
- `profile_photo_url` n'accepte que les URL internes `/api/photos/<uuid>`.
