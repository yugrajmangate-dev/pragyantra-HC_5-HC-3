# Frontend

Next.js app with the public report form (`/`) and the health authority dashboard (`/admin`).

```bash
npm ci
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
npm run build
```

| Setting | Use |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend address. Defaults to `http://127.0.0.1:8000` |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Login for `/admin`. Checked on the server. Without them, nobody can sign in |
| `BACKEND_API_KEY` | A long random value, the same one as on the backend. The server adds it when it reads the history, so the browser never sees it |
