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

## Available endpoints

| Method | Path               | Description |
|--------|--------------------|-------------|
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
curl -X POST http://localhost:5000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{"company":"Acme","role":"Frontend Developer","description":"React role","status":"Applied"}'
```

`readyState`: `0` = disconnected, `1` = connected, `2` = connecting, `3` = disconnecting.

## Verification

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

The frontend React app (`client/`) will be added as a separate step, keeping frontend and backend separate per the assessment requirements.