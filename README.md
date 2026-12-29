# Backoffice

Next.js, pour le personnel. Guide d'utilisation : [docs/guide-backoffice.md](docs/guide-backoffice.md).

```sh
cp .env.example .env.local
npm ci
npm run dev            # http://localhost:3001, l'API doit tourner sur http://localhost:8000
```

Pour les alertes immédiates, lancer aussi, dans le [backend](https://github.com/Yamoon224/OYA-BACKEND) : `php artisan reverb:start` et
`php artisan queue:work`.

## Vérifier

```sh
npm run check          # lint, types, tests avec couverture (70 % minimum), compilation
npm run api:generate   # après toute modification de contracts/openapi.yaml
```

Les textes sont dans `lib/i18n/fr.ts`. Le suivi des erreurs s'active avec `NEXT_PUBLIC_SENTRY_DSN`.
Les parcours dans le navigateur, accessibilité comprise, sont dans le projet du [site](https://github.com/Yamoon224/OYA-WEB).
