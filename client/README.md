# Trackly

React and Vite frontend for the job application tracker. Run these commands from client/ with Node 22.12+ and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Click an application to edit its fields or delete it. Use the summary cards to filter by status. The small charts show rolling seven-day application counts grouped by current status.

## Data source

The backend is the default data source. `client/.env.local` sets `VITE_API_URL=/api`, and Vite's dev server proxies `/api` to the Express server on port 5000 (see `server.proxy` in vite.config.js), so run the backend first (see ../server/README.md), then `npm run dev` here.

Choose Sign up to create an account with an email and password. Signup opens your dashboard immediately. Log out revokes the current session. Session cookies expire after seven days.

For an offline demo set `VITE_API_URL=` explicitly and restart Vite. This mode skips authentication and uses browser-only examples under trackly.jobs.v1. It cannot access server records.

For a same-origin production deployment, build with `npm run build` and serve dist/ behind the API (or any static host with an /api reverse proxy). Vite embeds frontend variables in the bundle, so keep secrets out of them — the database password lives only in ../server/.env.

The adapter in src/jobs.js uses GET and POST at /jobs and PUT and DELETE at /jobs/:id. It expects JSON with success and data or an error message. Records use _id, company, role, appliedDate, status and description. The UI treats appliedDate as a calendar date and uses the YYYY-MM-DD portion of ISO timestamps.

The list endpoint currently returns all records. Search, filters, analytics, sorting and pagination run on that list. If the server adds pagination, use server queries and /jobs/stats for global counts.

## Verification

Run npm run build and npm test. Playwright uses installed Edge on Windows or Chromium elsewhere (npx playwright install chromium). Tests launch local Vite servers on ports 5178 and 5179 and mock REST responses. They require no database.
