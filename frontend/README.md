## Sunshine Frontend

Next.js App Router frontend for the Sunshine Go backend.

### Environment

Create a `.env.local` file in `frontend/` with:

```env
BACKEND_URL=http://localhost:3000
```

The UI calls the backend through `src/app/api/[...path]/route.ts`, so the browser only talks to the Next.js server and you do not need to configure CORS just to run the frontend locally.

### Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000` by default, or run Next on another port if the Go API is already using `3000`:

```bash
npm run dev -- --port 3002
```

### Included screens

- Login against `POST /auth/login`
- Session summary from `GET /auth/session`
- Menu permissions from `GET /menus/me`
- Account list from `GET /accounts`
