# Reviewly

Reviewly is a public AI code-review app. Paste a code snippet to get practical feedback, identify potential bugs, and find ways to improve your code—no account required.

## Features

- Review snippets in JavaScript, TypeScript, Python, Java, Go, Rust, and other languages
- AI-generated feedback rendered as Markdown
- Syntax-highlighted code blocks using `rehype-highlight` and Highlight.js GitHub Dark
- Responsive interface built with React, Vite, and Tailwind CSS
- Input validation and clear error messages
- Public API with CORS support and per-IP rate limiting
- Automatic retry and model fallback for temporary Gemini errors

## Tech stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express
- **AI:** Google Gemini via `@google/genai`
- **Review formatting:** `react-markdown`, `rehype-highlight`, Highlight.js

## Requirements

- Node.js 22 or newer
- npm
- A Google Gemini API key
- MongoDB connection string for the backend database connection

## Run locally

Clone the repository, then set up the backend and frontend in separate terminals.

### 1. Configure the backend

Create `backend/.env`:

```env
PORT=8000
GOOGLE_GEMINI_KEY=your_gemini_api_key
MONGO_URI=your_mongodb_connection_string
CORS_ORIGIN=http://localhost:5173
TRUST_PROXY=false
```

Never commit `.env` or expose the Gemini API key in frontend code.

### 2. Start the backend

```bash
cd backend
npm install
npm run dev
```

The API runs at `http://localhost:8000`.

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite. During development, Vite proxies `/ai` requests to `http://localhost:8000`. Set `BACKEND_URL` if your backend uses a different address.

## API

### `POST /ai/get-review`

Request:

```json
{
  "code": "function greet(name) { return `Hello, ${name}!`; }"
}
```

The endpoint returns the review as plain text. Requests with missing or invalid code are rejected. Code is limited to 30,000 characters.

## Public deployment

Deploy the frontend and backend as separate services.

- Set the frontend build variable `VITE_API_URL` to the public backend origin, such as `https://api.example.com`.
- Set backend `CORS_ORIGIN` to the frontend's public origin, such as `https://reviewly.example.com`.
- Keep `GOOGLE_GEMINI_KEY` in the backend environment only.
- If the backend is behind one trusted reverse proxy, set `TRUST_PROXY=true` so rate limiting can use visitor IPs correctly.
- The API allows 20 review requests per IP every 15 minutes. Its default rate-limit counter is in memory; use a shared store if running multiple backend instances.

CORS is not authentication. The review endpoint is intentionally public, so keep Gemini usage quotas and billing limits enabled.

## Privacy

Submitted code is sent to Google's Gemini API to generate a review. Reviewly does not save submissions. Do not submit passwords, API keys, personal information, or code you are not allowed to share.
