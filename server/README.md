# Job Application Tracker - Server

Backend foundation for the Job Application Tracker (MERN stack technical assessment).

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

Copy `.env.example` to `.env` (already created locally):

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/job_application_tracker
```

For MongoDB Atlas, replace `MONGO_URI` with your cluster connection string.

3. Run the server:

Development (auto-reload):

```bash
npm run dev
```

Production:

```bash
npm start
```

## Email accounts

Use Node 22.12 or newer. Signup and login accept a JSON email and password (8–128 characters). Both return the account email and set a seven-day HttpOnly session cookie. Passwords are salted and hashed with scrypt. Email ownership verification and password reset are outside this flow.

The frontend uses the Vite proxy at /api. For production use HTTPS, NODE_ENV=production and CLIENT_ORIGIN set to the exact frontend origin without a trailing slash. The default development origins are http://127.0.0.1:5173 and http://localhost:5173.

All jobs and stats require a session and are scoped to the account. Existing documents without an owner stay hidden until the operator confirms ownership and sets owner to the corresponding User ObjectId.

## Available endpoints

| Method | Path               | Description |
|--------|--------------------|-------------|
| POST | /api/auth/signup | Register and start a session (201). Duplicate email returns 409. |
| POST | /api/auth/login | Start a session (200). Invalid credentials return 401. |
| GET | /api/auth/me | Return the signed-in email or 401. |
| POST | /api/auth/logout | Revoke the session and clear the cookie. |
| GET    | /api/health        | Health check; returns `{ success: true, message: "Server is running", database: <readyState> }` |
| GET    | /api/jobs          | List job applications (newest first). Query: `?status=Applied\|Interview\|Selected\|Rejected`, `?q=<text>` (searches company and role, case-insensitive) |
| GET    | /api/jobs/stats    | Dashboard stats: `{ total, Applied, Interview, Selected, Rejected }` counts |
| GET    | /api/jobs/:id      | Get one job application (`400` for malformed id, `404` if missing) |
| POST   | /api/jobs          | Create. Body: `company` (required), `role` (required), `appliedDate` (optional, defaults to today), `description` (optional), `status` (optional, defaults to `Applied`). Returns `201`. |
| PUT    | /api/jobs/:id      | Update any subset of the create fields; validators run, so an invalid `status` is rejected with `400` |
| DELETE | /api/jobs/:id      | Delete one job application |

All responses use the shape `{ success, data }` on success and `{ success: false, message }` on error. Validation failures (missing company/role, invalid status) return `400`.

Example create:

```bash
curl -c cookies.txt -H "Content-Type: application/json" -d '{"email":"demo@example.com","password":"example-only-password"}' http://localhost:5000/api/auth/signup
curl -b cookies.txt -X POST http://localhost:5000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{"company":"Acme","role":"Frontend Developer","description":"React role","status":"Applied"}'
```

`readyState`: `0` = disconnected, `1` = connected, `2` = connecting, `3` = disconnecting.

## Verification

With both packages installed, build client/ using npm run build with VITE_API_URL=/api. Then run node test/auth.integration.js from server/. It uses a temporary database on local MongoDB port 27017 and Edge on Windows or Playwright Chromium elsewhere. It covers registration, login, session expiry, logout, and job isolation.

With MongoDB running at `MONGO_URI`:

- Start the server: `npm run dev` (or `npm start`)
- Console should show `MongoDB connected: <host>:<port>` and `Server running on port 5000`
- Visit: `http://localhost:5000/api/health` → `{ "success": true, "message": "Server is running", "database": 1 }`

With MongoDB unreachable:

- Server exits with code 1 and prints a clear connection-failure message.

## Folder structure

```
server/
├── .env              # Environment variables (local, git-ignored)
├── .env.example      # Environment template
├── .gitignore
├── package.json
├── README.md
└── src/
    ├── config/
    │   └── db.js     # Mongoose database connection
    ├── app.js        # Express app, middleware, routes mount point
    ├── server.js     # Entry point: loads env, connects DB, starts server
    ├── routes/       # jobApplication.routes.js — /api/jobs endpoints
    ├── controllers/  # jobApplication.controller.js — CRUD + list/search + stats
    ├── models/       # jobApplication.model.js — JobApplication schema
    └── middleware/   # Custom middleware (to be added)
```

The React frontend lives in client/.
