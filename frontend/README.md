# Miralune frontend

## Requisitos

- Node.js 22.12 o superior
- El repositorio `Bakcend-Miralune` como backend independiente

## Preparar y ejecutar el backend

Desde la carpeta del backend:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Configura las claves del backend en su `.env`, nunca en el frontend.

## Preparar y ejecutar el frontend

Desde la carpeta `frontend`:

```powershell
npm install
Copy-Item .env.example .env
npm run dev -- --host 127.0.0.1 --port 5173
```

Abre `http://127.0.0.1:5173`.

## Variables

- `VITE_USE_MOCK_API=true`: usa datos simulados; no necesita backend.
- `VITE_USE_MOCK_API=false`: usa la API real.
- `VITE_API_BASE_URL=http://127.0.0.1:8000`: URL del backend.
- `VITE_ENABLE_UNAPPROVED_ENDPOINTS=true`: habilita las rutas aprobadas de
  búsqueda y populares del catálogo.

El frontend usa `GET /api/genres`, `GET /api/series/search`,
`GET /api/series/popular`, `GET /api/series/{source}/{id}` y
`POST /api/recommendations`.

Al finalizar la intro, el primer uso muestra el cuestionario de gustos. El
perfil confirmado se guarda localmente; “Rehacer mis gustos” permite repetirlo.

## Verificación

```powershell
npm test
npm run lint
npm run build
```
