# Fullness Labs Backend

Multi-tenant SaaS backend API for **Fullness Labs** (`fullnesslabs.online`), enabling registered users to create, customize, manage, and publish personal portfolio websites under unique platform subdomains (`username.fullnesslabs.online`) from a single shared backend and MongoDB Atlas database.

## Platform Architecture

- **Main Website**: `https://fullnesslabs.online`
- **Dashboard**: `https://app.fullnesslabs.online`
- **Backend API**: `https://api.fullnesslabs.online`
- **Public Portfolios**: `https://<username>.fullnesslabs.online`

### Key Design Principles
- **Single Shared Multi-Tenant Backend**: Publishing updates database state (`status: 'published'`, `publishedAt`) and registers the subdomain record rather than provisioning per-user deployments.
- **Modular Structure**: Thin controllers delegate business logic to dedicated service layers, with Zod request validation and centralized Mongoose models/indexes.
- **Tenant Isolation**: Public portfolio access uses hostname-based `tenantResolver` middleware strictly limited to published one-level subdomains, completely separate from authenticated dashboard APIs (`req.user.id` ownership checks).

## Tech Stack
- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database**: MongoDB Atlas with Mongoose ODM
- **Validation**: Zod
- **Auth & Security**: JWT (access + hashed refresh tokens in `Session` collection), bcrypt, HTTP-only cookies, CSRF double-submit + Origin validation, Helmet, explicit CORS allowlist, Morgan, express-rate-limit, NoSQL injection sanitization
- **Media Storage**: Cloudinary via Multer memory storage + magic-byte inspection

## Project Structure

```text
backend/
├── src/
│   ├── config/
│   │   ├── cloudinary.js
│   │   ├── constants.js
│   │   ├── database.js
│   │   └── environment.js
│   ├── middleware/
│   │   ├── authenticate.js
│   │   ├── authorize.js
│   │   ├── csrf.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── rateLimiter.js
│   │   ├── sanitize.js
│   │   ├── tenantResolver.js
│   │   └── validate.js
│   ├── modules/
│   │   ├── analytics/
│   │   ├── auth/
│   │   ├── media/
│   │   ├── portfolios/
│   │   ├── projects/
│   │   ├── publishing/
│   │   ├── templates/
│   │   └── users/
│   ├── routes/
│   │   └── index.js
│   ├── scripts/
│   │   └── seedTemplates.js
│   ├── utils/
│   │   ├── AppError.js
│   │   ├── asyncHandler.js
│   │   ├── cache.js
│   │   ├── generateToken.js
│   │   ├── response.js
│   │   └── validators.js
│   ├── app.js
│   └── server.js
├── tests/
├── .env.example
├── .gitignore
├── API_DOCS.md
├── package.json
└── README.md
```

## Installation & Setup

1. **Install dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```
   Required variables:
   - `MONGODB_URI`: MongoDB Atlas connection string
   - `MONGODB_DATABASE_NAME`: Database name (e.g. `fullness_labs`)
   - `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`: Distinct strong random secrets (32+ chars in production)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Cloudinary credentials (required in production)
   - `MAIN_DOMAIN`: `fullnesslabs.online`
   - `API_URL`, `CLIENT_URL`, `DASHBOARD_URL`: Platform URLs for CORS and token issuer

3. **Seed default templates** (`Modern Dark`, `Minimal Light`, `Developer Pro`):
   ```bash
   npm run seed
   ```

4. **Start the server**:
   ```bash
   # Development (watch mode)
   npm run dev

   # Production
   npm start
   ```

5. **Run automated tests**:
   ```bash
   npm test
   ```

## Security Highlights
- `passwordHash` is excluded at schema level (`select: false`) and stripped in `toJSON` transforms.
- Refresh tokens are stored as SHA-256 hashes in the `sessions` collection with TTL cleanup, rotation, and automatic full-session revocation upon reuse detection.
- Cookies are configured with `httpOnly: true`, `secure: true` (in production), and `.fullnesslabs.online` domain sharing across `fullnesslabs.online`, `app.fullnesslabs.online`, and `api.fullnesslabs.online`.
- State-changing cookie-authenticated requests enforce `Origin` allowlist checks and double-submit `X-CSRF-Token` validation.
- Usernames are validated for DNS subdomain safety and checked against reserved platform subdomains (`www`, `app`, `api`, `admin`, `mail`, `support`, etc.).
- Tenant resolution validates single-level subdomains under `fullnesslabs.online`, respects explicit `TRUST_PROXY`, rejects malformed/multi-value host headers, and only exposes `published` portfolios.

## API Documentation
See [API_DOCS.md](./API_DOCS.md) for full endpoint specifications, request/response schemas, and Next.js renderer integration notes.
