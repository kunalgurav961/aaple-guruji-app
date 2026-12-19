# aaple-guruji-backend

Express + TypeScript + MongoDB authentication API: JWT access tokens and rotating refresh tokens in httpOnly cookies.

Architecture: `routes → controller → DAO → model`. `services/` is reserved for third-party integrations (email, S3, payments, OAuth).

## Run

Requires Node.js 20+ and a running MongoDB.

```bash
npm install
cp .env.example .env    # then set MONGO_URI and two different 64-byte random secrets
npm run dev             # tsx watch
npm run typecheck
npm run build && npm start
```

Generate a secret: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`

## Frontend (Vite dev proxy)

There's no CORS. The frontend calls `/api/...` on its own origin and Vite forwards it, so the `sameSite: "strict"` refresh cookie works.

```js
// vite.config.js
export default defineConfig({
  server: {
    proxy: {
      "/api": { target: "http://localhost:3000", changeOrigin: true },
    },
  },
});
```

Keep the access token in memory (not localStorage) and send it as `Authorization: Bearer <token>`. On a 401, or on page load, call `POST /api/v1/auth/refresh` to get a new one; the browser sends the cookie automatically.

In production, serve the frontend and the API from the same origin (reverse proxy) so the cookie stays first-party.

## Response format

```json
{ "success": true, "message": "...", "data": {} }
{ "success": false, "message": "...", "errors": [{ "field": "email", "message": "..." }] }
```

`stack` is added to failures only when `NODE_ENV` is not `production`.

## Endpoints (`/api/v1/auth`)

### POST /register

```json
// request
{ "name": "Kunal", "email": "kunal@example.com", "password": "secret123" }
// 201 (also sets the refreshToken cookie: httpOnly, SameSite=Strict, Path=/api/v1/auth, 7 days)
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": { "id": "665f...", "name": "Kunal", "email": "kunal@example.com", "createdAt": "...", "updatedAt": "..." },
    "accessToken": "eyJhbGciOi..."
  }
}
// 422
{ "success": false, "message": "Validation failed", "errors": [{ "field": "password", "message": "Password must contain at least one number" }] }
// 409
{ "success": false, "message": "Duplicate value", "errors": [{ "field": "email", "message": "email is already in use" }] }
```

### POST /login

```json
// request
{ "email": "kunal@example.com", "password": "secret123" }
// 200 (sets the refreshToken cookie)
{ "success": true, "message": "Login successful", "data": { "user": { "id": "665f...", "name": "Kunal", "email": "kunal@example.com", "createdAt": "...", "updatedAt": "..." }, "accessToken": "eyJhbGciOi..." } }
// 401 (same for unknown email and wrong password)
{ "success": false, "message": "Invalid credentials", "errors": [] }
```

### POST /refresh

No body; uses the `refreshToken` cookie. Rotates both tokens. Reusing an old refresh token revokes the session.

```json
// 200 (sets a new refreshToken cookie)
{ "success": true, "message": "Token refreshed", "data": { "user": { "id": "665f...", "name": "Kunal", "email": "kunal@example.com", "createdAt": "...", "updatedAt": "..." }, "accessToken": "eyJhbGciOi..." } }
// 401
{ "success": false, "message": "Invalid refresh token", "errors": [] }
```

### POST /logout

No body. Clears the stored refresh token and the cookie. Always succeeds.

```json
{ "success": true, "message": "Logout successful", "data": null }
```

### GET /me

Header: `Authorization: Bearer <accessToken>`

```json
// 200
{ "success": true, "message": "Profile fetched", "data": { "user": { "id": "665f...", "name": "Kunal", "email": "kunal@example.com", "createdAt": "...", "updatedAt": "..." } } }
// 401
{ "success": false, "message": "Token expired", "errors": [] }
```

## Security notes

- Passwords: bcrypt (10 rounds), 8–72 characters (bcrypt ignores bytes past 72).
- Refresh tokens are stored as SHA-256 hashes and compared in constant time; rotation plus reuse detection.
- Login runs a dummy bcrypt compare for unknown emails, so timing doesn't reveal registered addresses.
- Only validated fields are read (`matchedData`), so extra fields like `role` are ignored.
- Body size is limited to 10kb, `x-powered-by` is disabled, and JWTs are pinned to HS256.
- Before production, also add `helmet` and rate limiting on `/auth/login` and `/auth/register`.
