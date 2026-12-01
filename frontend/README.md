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
VITE_ENABLE_UNAPPROVED_ENDPOINTS=false
```

`VITE_USE_MOCK_API=false` activa las solicitudes al backend; la URL debe apuntar
al puerto `8000`. Los endpoints experimentales permanecen desactivados mientras
`VITE_ENABLE_UNAPPROVED_ENDPOINTS=false`.

La ruta `POST /api/recommendations` responde actualmente `501` hasta completar
T14. El frontend no debe tratar esa respuesta como recomendaciones disponibles.
