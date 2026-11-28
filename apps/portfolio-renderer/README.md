# Fullness Labs Public Portfolio Renderer

Next.js App Router SSR application that serves published user portfolios at `https://<username>.fullnesslabs.online`.

## How It Works
1. Incoming requests carry the requested subdomain hostname (`eswar.fullnesslabs.online`).
2. `extractSubdomainUsername` validates a single-level non-reserved subdomain under `fullnesslabs.online`.
3. `fetchPublishedPortfolio` queries `GET ${NEXT_PUBLIC_API_URL}/public/portfolios/${username}` with `cache: 'no-store'` so unpublishing takes effect immediately.
4. Renders the selected template (`modern-dark`, `minimal-light`, or `developer-pro`) with dynamic `generateMetadata()` SEO tags, or returns Next.js 404 (`not-found.jsx`).

## Setup & Commands
```bash
cd apps/portfolio-renderer
cp .env.example .env.local
npm install
npm run dev
npm run build
npm test
```

## Infrastructure Note
Wildcard DNS (`*.fullnesslabs.online`) and wildcard TLS certificates must be configured at your DNS/reverse-proxy provider (e.g., Cloudflare/Vercel/Nginx) to route subdomain traffic to this Next.js application.
