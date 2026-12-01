# Miralune frontend

## Requisitos

- Node.js 22.12 o superior
- El repositorio `Bakcend-Miralune` como backend independiente

## Preparación

Instala las dependencias del frontend:

```powershell
npm install
```

Si `frontend/.env` no existe, copia `frontend/.env.example`:

```powershell
Copy-Item .env.example .env
```

Variables disponibles:

- `VITE_USE_MOCK_API=false`: usa la API real.
- `VITE_API_BASE_URL=http://127.0.0.1:8000`: URL del backend.
- `VITE_ENABLE_UNAPPROVED_ENDPOINTS=false`: mantiene deshabilitadas las
  rutas reales que aún no están aprobadas o implementadas.

## Ejecución

1. Desde el repositorio `Bakcend-Miralune`, crea el entorno, instala las
   dependencias y ejecuta el backend en el puerto 8000:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
   ```

2. Desde esta carpeta `frontend`, inicia Vite en el puerto 5173:

   ```powershell
   npm run dev -- --port 5173
   ```

Abre `http://localhost:5173`.

## Verificación

```powershell
npm test
npm run lint
npm run build
```
