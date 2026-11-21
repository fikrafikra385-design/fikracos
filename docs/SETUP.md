# Fikracos — mise en service

Fikracos tourne sur **la même base Supabase et le même Cloudinary que ParaFikra**. Le catalogue n'est pas copié : la vue `b2b_products` lit les tables ParaFikra en excluant prix, coûts, stock et lots.

## 1. Variables d'environnement (depuis Vercel)

```bash
cd ~/Downloads/paracos
vercel link                      # choisir le projet ParaFikra
vercel env pull .env.local --environment=production
vercel link                      # puis re-lier au projet Fikracos pour le déploiement
```

Variables propres à Fikracos à ajouter dans le projet Vercel Fikracos (`vercel env add`) :
`SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
`NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` (copiés de ParaFikra), plus `NEXT_PUBLIC_SITE_URL`,
`SYNC_SECRET_KEY`, `LEAD_IP_SALT`, `META_CAPI_ACCESS_TOKEN`. Voir `.env.example`.

## 2. Migration SQL (une fois)

Supabase Dashboard > SQL Editor > coller `supabase/migrations/20261121000000_paracos_b2b.sql` > Run.
Le script est idempotent et ne modifie aucune table ParaFikra.

## 3. Supabase Auth

Authentication > URL Configuration > **Redirect URLs** : ajouter
`https://<domaine-paracos>/auth/callback` et `http://localhost:3001/auth/callback`.
Sans cela, le lien de confirmation renvoie vers le site ParaFikra.

## 4. Webhook de synchronisation (FR-07)

Database > Webhooks > Create :
- Table : `public.Product`, événements INSERT / UPDATE / DELETE
- URL : `https://<domaine-paracos>/api/sync/product-webhook`
- Header HTTP : `x-paracos-sync-secret: <SYNC_SECRET_KEY>`

## 5. Administrateurs

Les admins Fikracos sont les comptes ParaFikra dont `"Profile".role = 'admin'`. Aucun compte à créer.

## 6. Pixel Meta

Admin Fikracos > Paramètres : saisir l'identifiant Pixel. `META_CAPI_ACCESS_TOKEN` active l'API Conversions ;
`META_CAPI_TEST_EVENT_CODE` permet de vérifier la déduplication dans Events Manager.

## 7. Nettoyage (fichiers de la maquette, plus importés)

```bash
git rm -r src/components/catalog-view.tsx src/components/navbar.tsx src/components/product-card.tsx \
  src/components/product-modal.tsx src/lib/data/catalog.ts src/components/store \
  src/components/graphics/distribution-network.tsx public/paracos-logo.svg public/parafikra.svg
```
