# Miralune frontend

## Arrancar el backend

El backend vive en el repositorio separado `../Bakcend-Miralune` y escucha en
el puerto `8000`. Desde la raíz del repositorio `MIRALUNE`, en una terminal:

```powershell
Set-Location ..\Bakcend-Miralune
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## Arrancar el frontend

En otra terminal, desde la raíz de `MIRALUNE`:

```powershell
Set-Location frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Vite muestra la dirección local al iniciar.

## Variables de entorno

Copia `.env.example` como `.env` si todavía no existe y configura:

```dotenv
VITE_USE_MOCK_API=false
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_ENABLE_UNAPPROVED_ENDPOINTS=true
```

`VITE_USE_MOCK_API=false` activa las solicitudes al backend; la URL debe apuntar
al puerto `8000`. `VITE_ENABLE_UNAPPROVED_ENDPOINTS=true` habilita las rutas de
búsqueda y populares del catálogo.

El catálogo usa `GET /api/genres`, `GET /api/series/search`,
`GET /api/series/popular` y `GET /api/series/{source}/{id}`. La generación
conversacional (`POST /api/recommendations`) sigue pendiente de T14 y responde
`501` hasta que se implemente.
