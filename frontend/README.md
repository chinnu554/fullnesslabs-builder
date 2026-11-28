# Fullness Labs Frontend

React + Vite + Tailwind CSS SaaS frontend for **Fullness Labs** (`fullnesslabs.online` & `app.fullnesslabs.online`).

## Features
- **Marketing Website**: Landing page with live portfolio preview (`eswar.fullnesslabs.online`), Features, Templates gallery, Pricing, Privacy, and Terms.
- **Cookie-Based Authentication**: Register, Login, automatic refresh-token rotation with CSRF protection (`withCredentials: true`, zero localStorage tokens), and Protected Routes.
- **Dashboard & Portfolio Editor**: Multi-section editor (Personal Info, Skills, Experience, Education, Social Links, SEO) with debounced autosave and instant responsive Live Preview (Desktop/Tablet/Mobile + full-tab preview).
- **Projects, Templates, Publishing & Analytics**: Full project CRUD with Cloudinary image uploads and ordering, decoupled template switching, instant subdomain publishing, and Recharts analytics.

## Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Environment Variables
- `VITE_API_URL`: Backend base URL (e.g., `http://localhost:5000/api/v1` locally or `https://api.fullnesslabs.online/api/v1` in production)
- `VITE_MAIN_DOMAIN`: `fullnesslabs.online`
- `VITE_DASHBOARD_URL`: `https://app.fullnesslabs.online`

## Build & Test
```bash
npm run build
npm test
```

## Backend Alignment Notes
- `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password`, password change, email update, and `DELETE /api/v1/users/me` are not yet implemented in the backend API; the frontend clearly surfaces their status rather than mocking them.
