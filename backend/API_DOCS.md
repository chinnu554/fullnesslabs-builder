# Fullness Labs API Documentation (v1)

Base URL: `https://api.fullnesslabs.online/api/v1` (local: `http://localhost:5000/api/v1`)

## Response Envelope

### Success
```json
{
  "success": true,
  "message": "Portfolio retrieved successfully",
  "data": {}
}
```

### Error
```json
{
  "success": false,
  "message": "Portfolio not found",
  "errors": []
}
```

## Authentication & CSRF

- **Bearer Authentication**: Send `Authorization: Bearer <accessToken>`.
- **Cookie Authentication**: Login and refresh endpoints set `accessToken` (`httpOnly`), `refreshToken` (`httpOnly`, path `/api/v1/auth`), and `csrfToken` (readable cookie).
- **CSRF Requirement**: State-changing endpoints (`POST`, `PATCH`, `PUT`, `DELETE`) using cookie authentication (including `/auth/refresh` and `/auth/logout`) require the `X-CSRF-Token` header matching the `csrfToken` cookie, and an allowed `Origin` when `Origin` is present.

---

## Health Check
### `GET /api/v1/health`
Returns API and MongoDB connection status.

---

## Auth Endpoints (`/api/v1/auth`)

### `POST /api/v1/auth/register`
Registers a new user (`role: "user"`).
- **Body**: `{ "name": "Eswar", "email": "eswar@example.com", "password": "StrongPassword123" }`
- **Password Rules**: Min 8 chars, must include uppercase, lowercase, and a number.
- **Responses**: `201 Created`, `400 Validation failed`, `409 Email exists`.

### `POST /api/v1/auth/login`
Authenticates user, creates a hashed refresh-token session, and sets auth cookies.
- **Body**: `{ "email": "eswar@example.com", "password": "StrongPassword123" }`
- **Responses**: `200 OK` (`{ user, accessToken, csrfToken }`), `401 Invalid credentials`.

### `POST /api/v1/auth/refresh`
Rotates the refresh token using the `refreshToken` cookie (`X-CSRF-Token` required). Reusing a rotated or logged-out refresh token revokes all sessions for the user.
- **Responses**: `200 OK`, `401 Invalid/revoked/expired refresh token`, `403 CSRF failed`.

### `POST /api/v1/auth/logout`
Revokes the active session associated with the `refreshToken` cookie and clears auth cookies (`X-CSRF-Token` required if cookies present).
- **Responses**: `200 OK`.

### `GET /api/v1/auth/me` *(Authenticated)*
Returns the authenticated user's safe profile.

---

## Users Endpoints (`/api/v1/users`) *(Authenticated)*
- `GET /api/v1/users/me`: Get current user profile.
- `PATCH /api/v1/users/me`: Update `{ name }`.
- `GET /api/v1/users`: List users (`admin` role only).

---

## Portfolios Endpoints (`/api/v1/portfolios`) *(Authenticated)*

### `POST /api/v1/portfolios`
Creates the authenticated user's portfolio (MVP limit: 1 portfolio per user) and provisions the `<username>.fullnesslabs.online` subdomain record.
- **Body**:
  ```json
  {
    "username": "eswar",
    "templateId": "65f...",
    "personalInfo": {
      "name": "Eswar",
      "occupation": "Full Stack Engineer",
      "bio": "Building scalable SaaS systems.",
      "location": "Hyderabad",
      "email": "eswar@example.com",
      "skills": [{ "name": "Node.js", "category": "Backend" }]
    },
    "socialLinks": {
      "github": "https://github.com/eswar"
    },
    "seo": {
      "title": "Eswar | Full Stack Engineer",
      "description": "Portfolio of Eswar"
    }
  }
  ```

### `GET /api/v1/portfolios/me`
Returns the authenticated user's portfolio, populated template, and associated domains.

### `PATCH /api/v1/portfolios/me`
Updates permitted portfolio fields (`username`, `personalInfo`, `socialLinks`, `seo`). Internal fields (`userId`, `status`, `publishedAt`) are rejected.

### `PATCH /api/v1/portfolios/template`
Selects an active template for the user's portfolio.
- **Body**: `{ "templateId": "<ObjectId>" }`

### `DELETE /api/v1/portfolios/me`
Deletes the user's portfolio along with associated projects, domains, media records, and analytics.

---

## Projects Endpoints (`/api/v1/projects`) *(Authenticated)*
All project operations enforce portfolio ownership (`portfolio.userId === req.user.id`).
- `POST /api/v1/projects`: Create project (`title`, `description`, `image`, `technologies[]`, `githubUrl`, `liveUrl`, `displayOrder`).
- `GET /api/v1/projects`: List user's projects ordered by `displayOrder` ascending.
- `GET /api/v1/projects/:projectId`: Get a single owned project.
- `PATCH /api/v1/projects/:projectId`: Update an owned project.
- `DELETE /api/v1/projects/:projectId`: Delete an owned project.

---

## Templates Endpoints (`/api/v1/templates`)
- `GET /api/v1/templates`: List all active templates.
- `GET /api/v1/templates/:slug`: Get active template details by slug (`modern-dark`, `minimal-light`, `developer-pro`).

---

## Publishing Endpoints (`/api/v1/publishing`) *(Authenticated)*
- `POST /api/v1/publishing/publish`: Validates username, `personalInfo.name`, and active `templateId`, updates `status` to `published`, sets `publishedAt`, invalidates cache, and returns:
  ```json
  {
    "success": true,
    "message": "Portfolio published successfully",
    "data": {
      "username": "eswar",
      "url": "https://eswar.fullnesslabs.online",
      "status": "published",
      "publishedAt": "2026-11-28T06:45:00.000Z"
    }
  }
  ```
- `POST /api/v1/publishing/unpublish`: Sets `status` to `unpublished` and invalidates cache immediately.
- `GET /api/v1/publishing/status`: Returns current status, public URL, readiness flag, and any missing requirements.

---

## Public Tenant Resolution (`/api/v1/public`)
### `GET /api/v1/public/portfolio`
Resolves a published portfolio strictly from the request hostname (`<username>.fullnesslabs.online`).
- Rejects bare `fullnesslabs.online`, multi-level subdomains (`a.b.fullnesslabs.online`), reserved subdomains (`www`, `app`, `api`, `admin`, `mail`, `support`), unknown hosts, and draft/unpublished portfolios.
- Increments daily aggregated analytics views (skipping bots and authenticated owner previews).
- Designed for integration with the Next.js portfolio renderer forwarding the validated host behind a trusted reverse proxy.

---

## Media Endpoints (`/api/v1/media`) *(Authenticated)*
- `POST /api/v1/media/upload`: Multipart `form-data` with field `image` (JPEG, PNG, WEBP, GIF; max 5MB; verified by MIME type and magic bytes) and optional `purpose` (`profile` | `project` | `general`).
- `GET /api/v1/media`: List uploaded media for the user's portfolio.
- `DELETE /api/v1/media/:mediaId`: Delete an owned image from Cloudinary and database.

---

## Analytics Endpoints (`/api/v1/analytics`) *(Authenticated)*
- `GET /api/v1/analytics/me?days=30`: Daily view counts grouped by date and referrer.
- `GET /api/v1/analytics/me/overview`: Total views, 7-day views, 30-day views, and top referrers.
