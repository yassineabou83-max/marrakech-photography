# Mohamed Yassine Abou El Benna — Marrakech Photography

A minimal, editorial photography portfolio inspired by Aren Vale, built for a Marrakech hospitality, riad/Airbnb, portrait, and desert-experience photographer.

## Pages

- `/` — **Home**: Intro loader (`Developing` 000–100, once per session) + full-viewport GPU-rendered WebGL2 curved carousel with drag, wheel, hover dim, custom cursor pill, and Canvas 2D fallback.
- `/index` — **Index Grid**: 16 projects with category filter pills and cursor-scrub multi-frame covers.
- `/index/list` — **Index List**: Minimal editorial table (`Year`, `Project`, `Category`, `Client`, `Frames`) with floating cover preview on hover.
- `/work/:slug` — **Project Page**: Optional metadata row (empty fields hide automatically), repeating editorial gallery rhythm, full-screen lightbox with keyboard & swipe controls, and Next Project navigation.
- `/about` — **About & Contact**: Studio profile, featured Marrakech photograph, pull quote, and contact form with `idle`, `sending`, `sent`, and `error` states.
- `*` — **404**: Minimal `Out of frame` page with direct links back to Work and Index.

## Customizing Content

- **Studio info, live clock timezone, email, phone, social links, bio, contact form endpoint**: edit `src/data/site.ts`.
  - To receive contact form submissions directly in your inbox, paste a Formspree or Web3Forms endpoint URL into `SITE.formEndpoint`.
- **Projects & galleries**: edit `src/data/projects.ts` and add optimized WebP images to `public/images/`.

## Local Development

```bash
npm install
npm run dev
npm run build
```

## Deployment & Connecting a Custom Domain Later

The site is published on GitHub Pages from the `gh-pages` branch (built from `main`).

To connect a custom domain later:

1. Add your domain (e.g., `yourdomain.com`) as a single line in `public/CNAME`.
2. Rebuild with the root base path:
   ```bash
   VITE_BASE_PATH=/ npm run build
   ```
3. Push the updated `dist/` contents to the `gh-pages` branch (and commit `public/CNAME` to `main`).
4. Configure your DNS provider:
   - **Apex domain (`yourdomain.com`)**: add GitHub Pages `A` records pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - **Subdomain (`www.yourdomain.com`)**: add a `CNAME` record pointing to `yassineabou83-max.github.io`.
5. In GitHub **Settings → Pages**, enter your custom domain and enable **Enforce HTTPS**.
