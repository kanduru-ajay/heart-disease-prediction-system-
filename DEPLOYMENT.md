# Deployment Guide

## Docker (Recommended)

```bash
docker compose up --build -d
```

Production checklist:
- Set strong `DJANGO_SECRET_KEY`
- Set `DEBUG=False`
- Configure `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS`
- Use managed PostgreSQL

---

## Backend on Render

1. Push repository to GitHub
2. Create **PostgreSQL** database on Render
3. Create **Web Service** → Docker → point to `server/Dockerfile`, context `.`
4. Environment variables:

| Key | Value |
|-----|-------|
| `DJANGO_SECRET_KEY` | (generated) |
| `DEBUG` | `False` |
| `ALLOWED_HOSTS` | `your-app.onrender.com` |
| `POSTGRES_*` | From Render DB dashboard |
| `CORS_ALLOWED_ORIGINS` | `https://your-frontend.vercel.app` |

5. Deploy — entrypoint runs migrations automatically

Optional: use `render.yaml` blueprint for infrastructure-as-code.

---

## Frontend on Vercel

1. Import GitHub repo in Vercel
2. Set **Root Directory** to `client`
3. Framework: Vite
4. Environment variable:

```
VITE_API_URL=https://your-app.onrender.com/api
```

5. Deploy

`vercel.json` is included for SPA routing.

---

## Local Production Build

### Backend
```bash
cd server
gunicorn config.wsgi:application --bind 0.0.0.0:8000
```

### Frontend
```bash
cd client
npm run build
# Serve dist/ with nginx or Vercel
```

---

## Health Check

- API: `GET /api/dashboard/stats/` (requires auth) or Django admin `/admin/`

---

## SSL & CORS

Ensure backend CORS includes your Vercel domain. Use HTTPS everywhere in production.
