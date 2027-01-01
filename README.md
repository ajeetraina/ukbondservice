# UK Bond Seva Portal — Bonded Doctor Hill-Monitoring (demo)

Static Next.js build hosted on GitHub Pages at **https://ukbondservice.rangeelsraina.com**.

There is no backend: the former Postgres API routes are replaced by a browser-side store
(`src/lib/localdb.ts`) that answers the same `/api/...` calls. The 5-district sample dataset
(`src/lib/seed.ts`) is loaded on first visit and every change is saved to that browser's
`localStorage`. Home → "Load Sample Data" (or clearing site data) resets it.

## Login protection

The deployed site is encrypted end to end (`scripts/encrypt-site.mjs`): every page, script and
data file becomes an AES-256-GCM blob. Only a sign-in page is public. The key is derived from
`username:password` (PBKDF2-SHA256, 600k iterations), so both have to be right. The username is
case-insensitive. Sessions last 12 hours; the 🔒 icon in the header signs out.

Required repository secrets (**Settings → Secrets and variables → Actions**):

| Secret            | Value                              |
| ----------------- | ---------------------------------- |
| `PORTAL_USERNAME` | the shared login name              |
| `PORTAL_PASSWORD` | the shared password, 16+ characters |

If either is missing the build fails instead of publishing an unprotected site.
Changing either one and redeploying signs everyone out.

## Local development

```bash
npm install
npm run dev                     # http://localhost:3000 (no login locally)
```

## Deploy

Pushing to `main` runs `.github/workflows/deploy-pages.yml`: static export → encrypt → GitHub Pages.
One-time setup:
1. **Settings → Pages → Source: GitHub Actions**, custom domain `ukbondservice.rangeelsraina.com`, Enforce HTTPS.
2. DNS: `CNAME ukbondservice → ajeetraina.github.io`.
