# ArenRed Web Vault

Curated template website library for **ArenRed Web Vault** featuring **51 live-recorded website templates** with smooth looping MP4 previews, category filtering, instant search (`/`), and direct links to each template's GitHub repository.

- **Live Subdomain (recommended):** `https://vault.anandram.me`
- **Organization:** `https://github.com/arenredd-web-vault`

## Local preview

```bash
cd public
python3 -m http.server 8080
```

## Deploy

Deploy the `public/` directory to GitHub Pages, Vercel, or Cloudflare Pages, then add a DNS `CNAME` record pointing `vault` → your host (`arenredd-web-vault.github.io` or Vercel/Cloudflare target).
