# Reviewly

Reviewly is a public-facing AI code review interface built with React, Vite, and Tailwind CSS. Visitors can submit a code snippet without creating an account. Review output is rendered as Markdown, with code blocks highlighted using `rehype-highlight` and Highlight.js GitHub Dark styles. Submissions are sent to the backend and are not stored by the frontend.

## Run locally

1. Configure the backend `.env` with `GOOGLE_GEMINI_KEY`.
2. Start the backend from `backend/` with `npm run dev`.
3. Start the frontend from `frontend/` with `npm run dev`.

Vite proxies `/ai` requests to `http://localhost:8000`. Set `BACKEND_URL` if the backend runs elsewhere during development.

## Deploy publicly

Deploy the backend and frontend as separate services. Keep `GOOGLE_GEMINI_KEY` only in the backend environment; never put it in a `VITE_` variable.

- Set the frontend build environment variable `VITE_API_URL` to the public backend origin, for example `https://api.example.com`.
- Set backend `CORS_ORIGIN` to the frontend's public origin, for example `https://reviewly.example.com`. Multiple allowed origins can be comma-separated. The default `*` allows public browser origins.
- If the backend runs behind one trusted reverse proxy, set `TRUST_PROXY=true` so per-IP request limits use visitor IPs correctly.

The public review endpoint is limited to 20 requests per IP every 15 minutes using an in-memory counter. For multiple backend instances, configure a shared rate-limit store. Keep provider quotas and billing limits enabled as well; CORS is not an API access-control mechanism.

Submitted code is sent to Google's Gemini API to generate a review. Do not submit secrets or code you are not allowed to share.
