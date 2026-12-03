# TASKS.md — Miralune

> **Etapa SDD:** 5. Tareas e implementación  
> **Propósito:** dividir el plan en tareas pequeñas, ordenadas y verificables.

| Campo | Valor |
|---|---|
| Proyecto | Miralune |
| Versión | 1.0.0 |
| Responsables | Luz Karime - Sebastian Morelo |
| Fecha | 2026-11-25 (actualizado 2026-12-02) |
| Estado | Borrador |

## 1. Objetivo

Organizar la construcción de Miralune conforme a PLAN.md y PROJECT_SPEC.md, PLAN.md 1.1.0 y PROJECT_SPEC.md 1.1.0, ambos en borrador. Las cinco fases de este listado separan la validación y entrega que el plan agrupa en su cuarta fase. Los estados se actualizaron el 2026-12-02 con el código real de ambos repositorios (MIRALUNE y Bakcend-Miralune). La implementación avanzó antes de aprobar T01 a T03; esas aprobaciones siguen pendientes. Asignación: Luz Karime (frontend) y Sebastian Morelo (backend); las tareas de preparación inicial, integración, pruebas y entrega son del equipo.

## 2. Reglas de ejecución

1. Leer `CONSTITUTION.md`, `PROJECT_SPEC.md` y `PLAN.md`.
2. Seguir el orden y las dependencias; completar la aprobación de T03 antes de programar.
3. Implementar una tarea verificable a la vez.
4. No agregar funcionalidades ni dependencias no aprobadas.
5. Ejecutar y registrar las pruebas disponibles, distinguiendo simulaciones de consultas reales.
6. Marcar una tarea completa solo con evidencia y revisión del otro integrante.
7. Registrar bloqueos y defectos; no aprobar cambios propios mediante IA.
8. Aplicar las convenciones de ramas y commits del plan aprobado.

## 3. Estados

- **Pendiente:** aún no iniciada.
- **En progreso:** en desarrollo.
- **Bloqueada:** no puede continuar.
- **En revisión:** requiere validación.
- **Completada:** cumple el criterio y tiene evidencia.

## 4. Fase 1 — Preparación

### T01 — Revisar y aprobar documentos

- **Objetivo:** Resolver las decisiones pendientes antes de programar.
- **Requisitos relacionados:** RNF-05, RNF-12.
- **Archivos afectados:** `CONSTITUTION.md`, `PROJECT_SPEC.md`, `PLAN.md`, `TASKS.md`.
- **Dependencias:** Ninguna.
- **Responsable:** Equipo (Luz Karime y Sebastian Morelo).
- **Estado:** Pendiente.

**Actividades:**

- [ ] Confirmar alcance móvil, ausencia de cuentas y ausencia de base de datos propia; verificar que la constitución lo refleje.
- [ ] Acordar RN-05, límites de contexto, rendimiento y criterios de prueba.
- [ ] Registrar aprobación de ambos responsables.

**Resultado esperado y criterio de finalización:** Documentos coherentes y decisiones de alcance registradas; aprobación técnica final en T03.

**Evidencia prevista:** Acta de revisión. Pendiente de obtención.

### T02 — Evaluar proveedores externos

- **Objetivo:** Seleccionar proveedores de metadatos e IA.
- **Requisitos relacionados:** RF-05, RF-03, RNF-09.
- **Archivos afectados:** `docs/`.
- **Dependencias:** T01.
- **Responsable:** Equipo (Luz Karime y Sebastian Morelo).
- **Estado:** Pendiente. Los adaptadores de TMDB y Claude ya existen; la verificación de licencias, atribuciones, cuotas, costos y retención sigue sin registrarse.

**Actividades:**

- [ ] Evaluar TMDB y alternativas autorizadas, licencias, atribuciones, cuotas y costos.
- [ ] Revisar retención de mensajes y condiciones de privacidad.

**Resultado esperado y criterio de finalización:** Proveedores seleccionados y condiciones verificadas por el equipo.

**Evidencia prevista:** Registro de evaluación y aprobación. Pendiente de obtención.

### T03 — Seleccionar tecnologías y versiones

- **Objetivo:** Fijar herramientas compatibles.
- **Requisitos relacionados:** RNF-05, RNF-12.
- **Archivos afectados:** `PLAN.md`, `PROJECT_SPEC.md`, `TASKS.md`.
- **Dependencias:** T02.
- **Responsable:** Equipo (Luz Karime y Sebastian Morelo).
- **Estado:** Pendiente. Las versiones se fijaron en `package-lock.json` y `requirements.txt` (2026-12-02), pero la matriz no está aprobada.

**Actividades:**

- [ ] Aprobar la matriz de tecnologías de PLAN.md §3 (TypeScript, FastAPI, REST, localStorage, TMDB, API de Claude, herramientas de pruebas) y fijar versiones exactas con lockfiles.
- [ ] Acordar versiones, estrategia de recomendación y control de versiones.
- [ ] Aprobar plan y tareas antes de iniciar código.

**Resultado esperado y criterio de finalización:** Checklist de inicio de PLAN.md aprobado.

**Evidencia prevista:** Matriz de versiones y aprobación. Pendiente de obtención.

### T04 — Preparar repositorio

- **Objetivo:** Organizar trabajo colaborativo.
- **Requisitos relacionados:** RNF-05.
- **Archivos afectados:** `README.md`, `.gitignore`.
- **Dependencias:** T03.
- **Responsable:** Equipo (Luz Karime y Sebastian Morelo).
- **Estado:** En revisión (2026-12-02). Pendiente: confirmar la revisión cruzada y la aprobación de T03.

**Actividades:**

- [ ] Crear repositorio y ramas main/develop si se aprueba GitHub.
- [ ] Configurar exclusiones y revisión mediante Pull Request.

**Resultado esperado y criterio de finalización:** Repositorio accesible a ambos integrantes y sin secretos.

**Evidencia obtenida (2026-12-02):** repositorios https://github.com/Sebastian787-max/MIRALUNE y https://github.com/Sebastian787-max/Bakcend-Miralune, con `.gitignore` que excluye `.env` y `.venv` en el backend y Pull Requests en uso en ambos. Nota: el historial del repositorio del frontend conserva archivos `__pycache__` del backend que se subieron antes de separarlos; ya no están en el árbol actual.

### T05 — Preparar frontend

- **Objetivo:** Configurar React y Vite.
- **Requisitos relacionados:** RF-01, RNF-05.
- **Archivos afectados:** `frontend/package.json`, `frontend/src/`.
- **Dependencias:** T04.
- **Responsable:** Luz Karime.
- **Estado:** En revisión (2026-11-30; reverificada el 2026-12-02). Pendiente: revisión del otro integrante y aprobación de T03 para las versiones fijadas.

**Actividades:**

- [x] Inicializar proyecto con lenguaje aprobado (React 19.3.1, TypeScript 6.0.3, Vite 8.1.7; versiones exactas en `package.json` y `package-lock.json`).
- [x] Configurar herramientas de formato y pruebas (Prettier 3.10, ESLint 9.39 con typescript-eslint, react-hooks y jsx-a11y; Vitest 4.1 + Testing Library + jsdom 29).

**Resultado esperado y criterio de finalización:** Frontend inicial ejecutable y compilable.

**Evidencia obtenida (2026-11-30, Node 24.14):** `npm run lint` sin errores; `npm run format:check` correcto; `npm test` 1/1 prueba superada (`src/tests/App.test.tsx`); `npm run build` compilado sin errores; `npm run dev` responde HTTP 200 con la vista inicial. Se incluye la base visual espacial/nocturna (variables CSS en `src/index.css`) que deben reutilizar T16 y siguientes.

**Reverificación (2026-12-02, Node 22.23):** `npm ci`, `npm run lint`, `npm run format:check` y `npm run build` sin errores; `npm test` 34/34 en 7 archivos de prueba, ya con los cambios del Pull Request #13.

**Notas:** ESLint queda en 9.x porque `eslint-plugin-jsx-a11y` aún no admite ESLint 10; jsdom en 29.x porque 30+ exige Node ≥ 24.15. En Windows, Vitest falla con «failed to find the current suite» si la terminal abre la ruta con la unidad en minúscula (`c:\`); ejecutar desde `C:\`.

### T06 — Preparar backend

- **Objetivo:** Configurar Python y servidor aprobado.
- **Requisitos relacionados:** RF-04, RNF-03, RNF-05.
- **Archivos afectados:** `../Bakcend-Miralune/app/main.py`, `../Bakcend-Miralune/requirements.txt`, `../Bakcend-Miralune/.env.example`.
- **Dependencias:** T04.
- **Responsable:** Sebastian Morelo.
- **Estado:** En revisión (2026-12-02). Pendiente: revisión de Luz Karime.

**Actividades:**

- [ ] Preparar entorno virtual y dependencias fijadas.
- [ ] Configurar variables de entorno sin secretos y herramientas de prueba.

**Resultado esperado y criterio de finalización:** Backend inicial ejecutable; configuración reproducible.

**Evidencia obtenida (2026-12-02):** `requirements.txt` con versiones exactas, `.env.example` sin secretos, `.env` y `.venv` ignorados, Ruff sin errores y OpenAPI generado (`tests/test_app.py`).

## 5. Fase 2 — Desarrollo del núcleo

### T07 — Definir contratos de intercambio

- **Objetivo:** Definir entradas y salidas REST/JSON.
- **Requisitos relacionados:** RF-02, RF-03, RF-04, RF-08.
- **Archivos afectados:** `../Bakcend-Miralune/app/schemas/`, `docs/`.
- **Dependencias:** T06.
- **Responsable:** Sebastian Morelo.
- **Estado:** En revisión (2026-12-02). Pendiente: revisión cruzada y aprobación de los límites de `schemas/limits.py`.

**Actividades:**

- [ ] Documentar preferencias, mensajes, contexto, series y errores.
- [ ] Definir campos opcionales y límites aprobados.

**Resultado esperado y criterio de finalización:** Contratos documentados y consistentes entre cliente y servidor.

**Evidencia obtenida (2026-12-02):** esquemas en `app/schemas/`, contrato en `docs/api-contract.md` y `tests/test_schemas.py`. Límites vigentes: mensaje de 500 caracteres, contexto de 10 mensajes, descripción de 300, 10 géneros y 8 recomendaciones por respuesta.

### T08 — Validar solicitudes

- **Objetivo:** Rechazar entradas inválidas.
- **Requisitos relacionados:** RF-04, RNF-03.
- **Archivos afectados:** `../Bakcend-Miralune/app/schemas/`, `../Bakcend-Miralune/app/api/`, `../Bakcend-Miralune/tests/`.
- **Dependencias:** T07.
- **Responsable:** Sebastian Morelo.
- **Estado:** En progreso (2026-12-02). Defecto abierto E-01: sin `ANTHROPIC_API_KEY` la validación responde 503 en lugar de 422.

**Actividades:**

- [ ] Validar tipos, longitudes, formatos y rangos.
- [ ] Probar mensajes vacíos y tipos inválidos.

**Resultado esperado y criterio de finalización:** CP-04 superado; errores comprensibles.

**Evidencia parcial (2026-12-02):** `tests/test_request_validation.py` cubre mensaje vacío, tipo inválido, longitud, rol inválido, contexto excedido y años fuera de rango. En un entorno sin `ANTHROPIC_API_KEY` 6 de esas pruebas fallan (E-01); con claves de relleno pasan.

### T09 — Integrar proveedor de series

- **Objetivo:** Consultar metadatos reales.
- **Requisitos relacionados:** RF-05, RNF-11.
- **Archivos afectados:** `../Bakcend-Miralune/app/integrations/`, `../Bakcend-Miralune/tests/`.
- **Dependencias:** T08.
- **Responsable:** Sebastian Morelo.
- **Estado:** En revisión (2026-12-02). Pendiente: revisión cruzada y verificación de términos del proveedor (T02).

**Actividades:**

- [ ] Implementar adaptador del proveedor aprobado.
- [ ] Normalizar identificadores, fechas, origen y carátulas; validar respuestas.

**Resultado esperado y criterio de finalización:** CP-05 superado con datos controlados y origen conservado.

**Evidencia obtenida (2026-12-02):** `app/integrations/tmdb_client.py` y `tests/test_tmdb_client.py` (respuestas simuladas con respx: normalización, fechas inválidas descartadas, errores y tiempos de espera mapeados), una prueba real marcada `integration` y `scripts/smoke_tmdb.py`.

### T10 — Aplicar filtro temporal

- **Objetivo:** Restringir series al rango permitido.
- **Requisitos relacionados:** RF-07, RNF-11.
- **Archivos afectados:** `../Bakcend-Miralune/app/recommendations/`, `../Bakcend-Miralune/tests/`.
- **Dependencias:** T09.
- **Responsable:** Sebastian Morelo.
- **Estado:** En revisión (2026-12-02). Pendiente: revisión cruzada y decisión sobre RN-05 (hoy activa por defecto con `EXCLUDE_FUTURE_RELEASES=true`).

**Actividades:**

- [ ] Validar fecha original y calcular año máximo dinámicamente.
- [ ] Excluir fechas no verificables y aplicar RN-05 solo si se aprueba.

**Resultado esperado y criterio de finalización:** CP-07 a CP-11 superados; CP-27 según decisión aprobada.

**Evidencia obtenida (2026-12-02):** `tests/test_recommendation_domain.py`: límites del 31/12/2016 y del 01/01/2017, cambio de año con reloj controlado, serie sin fecha verificable y estreno futuro dentro del año actual.

### T11 — Seleccionar y ordenar recomendaciones

- **Objetivo:** Generar recomendaciones fundamentadas.
- **Requisitos relacionados:** RF-06, RF-07, RNF-11.
- **Archivos afectados:** `../Bakcend-Miralune/app/recommendations/`, `../Bakcend-Miralune/tests/`.
- **Dependencias:** T10.
- **Responsable:** Sebastian Morelo.
- **Estado:** En revisión (2026-12-02). Pendiente: revisión cruzada.

**Actividades:**

- [ ] Aplicar filtros explícitos y ordenar por afinidad.
- [ ] Eliminar duplicados y descartar títulos no verificados.

**Resultado esperado y criterio de finalización:** CP-06, CP-14 y CP-31 superados.

**Evidencia obtenida (2026-12-02):** filtro explícito de misterio, duplicados por origen e identificador, géneros excluidos y orden estable en `tests/test_recommendation_domain.py`; descarte de títulos desconocidos en `tests/test_claude_client.py`.

### T12 — Integrar adaptador conversacional

- **Objetivo:** Interpretar preferencias en lenguaje natural.
- **Requisitos relacionados:** RF-03, RF-12, RNF-09.
- **Archivos afectados:** `../Bakcend-Miralune/app/integrations/`, `../Bakcend-Miralune/app/services/`, `../Bakcend-Miralune/tests/`.
- **Dependencias:** T11.
- **Responsable:** Sebastian Morelo.
- **Estado:** En revisión (2026-12-02). Pendiente: revisión cruzada.

**Actividades:**

- [ ] Enviar solo contexto pertinente al proveedor aprobado.
- [ ] Solicitar aclaración ante contradicciones y no aceptar títulos sin verificar.

**Resultado esperado y criterio de finalización:** CP-03 y CP-30 superados.

**Evidencia obtenida (2026-12-02):** `tests/test_claude_client.py` con proveedor simulado: interpretación de lenguaje natural, preferencias contradictorias que conservan la aclaración, contexto limitado y errores del SDK sin texto sensible; prueba real marcada `integration` y `scripts/smoke_claude.py`.

### T13 — Refinar preferencias

- **Objetivo:** Actualizar criterios con nuevos mensajes.
- **Requisitos relacionados:** RF-12, RF-02.
- **Archivos afectados:** `../Bakcend-Miralune/app/services/`, `../Bakcend-Miralune/tests/`.
- **Dependencias:** T12.
- **Responsable:** Sebastian Morelo.
- **Estado:** En progreso (2026-12-02). El refinamiento usa las preferencias previas; falta una prueba explícita de CP-20.

**Actividades:**

- [ ] Aplicar nuevas preferencias explícitas sin incumplir restricciones.
- [ ] Verificar cambio de género y conservación del contexto pertinente.

**Resultado esperado y criterio de finalización:** CP-20 superado.

**Evidencia parcial (2026-12-02):** `ConversationalProvider.interpret` recibe `previous_preferences` y `tests/test_recommendations_api.py` verifica que se envían. Pendiente: prueba explícita de CP-20.

### T14 — Exponer operaciones de recomendación y detalle

- **Objetivo:** Conectar contratos y servicios.
- **Requisitos relacionados:** RF-04, RF-06, RF-09.
- **Archivos afectados:** `../Bakcend-Miralune/app/api/`, `../Bakcend-Miralune/app/services/`.
- **Dependencias:** T13.
- **Responsable:** Sebastian Morelo.
- **Estado:** En revisión (2026-12-02). Pendiente: revisión cruzada; ver desviación D-02.

**Actividades:**

- [ ] Coordinar validación, conversación y recomendaciones.
- [ ] Consultar detalle por identificador y devolver errores definidos.

**Resultado esperado y criterio de finalización:** API devuelve resultados verificables o errores según contrato.

**Evidencia obtenida (2026-12-02):** `tests/test_recommendations_api.py` (5 pruebas: candidatos verificados, recomendaciones variadas, aclaración, similares excluidas y sin resultados) y `tests/test_catalog_api.py` (11 pruebas: géneros, búsqueda, populares, detalle con 404, plataformas y regiones), con proveedores simulados.

### T15 — Controlar fallos externos

- **Objetivo:** Gestionar errores y tiempos de espera.
- **Requisitos relacionados:** RF-13, RNF-02, RNF-10.
- **Archivos afectados:** `../Bakcend-Miralune/app/core/`, `../Bakcend-Miralune/app/integrations/`, `../Bakcend-Miralune/tests/`.
- **Dependencias:** T14.
- **Responsable:** Sebastian Morelo.
- **Estado:** En progreso (2026-12-02). Los errores de proveedor se mapean en los adaptadores; falta verificar CP-21 a nivel de endpoint.

**Actividades:**

- [ ] Controlar desconexión, cuotas, respuestas inválidas y ausencia de resultados.
- [ ] Evitar trazas internas y datos inventados.

**Resultado esperado y criterio de finalización:** CP-21 y CP-22 superados en backend.

**Evidencia parcial (2026-12-02):** errores comunes en `app/core/errors.py` y pruebas de adaptadores para fallo de proveedor, tiempo de espera y respuesta inválida sin exponer el token. CP-22 se cubre con la prueba de «sin resultados»; falta CP-21 en el endpoint.

## 6. Fase 3 — Interfaz e integración

### T16 — Construir inicio y navegación

- **Objetivo:** Permitir acceder al chat.
- **Requisitos relacionados:** RF-01, RNF-04.
- **Archivos afectados:** `frontend/src/pages/`, `frontend/src/routes/`.
- **Dependencias:** T05, T07.
- **Responsable:** Luz Karime.
- **Estado:** En progreso (2026-12-02). Hay vista de inicio, pero no navegación por rutas (D-05).

**Actividades:**

- [ ] Crear vista inicial y navegación.
- [ ] Verificar acceso directo a consulta.

**Resultado esperado y criterio de finalización:** CP-01 superado.

**Evidencia parcial (2026-12-02):** `src/pages/HomePage.tsx`, `src/features/intro/` y `src/tests/App.test.tsx`.

### T17 — Construir filtros de preferencias

- **Objetivo:** Capturar género, año y gustos.
- **Requisitos relacionados:** RF-02.
- **Archivos afectados:** `frontend/src/features/recommendations/`.
- **Dependencias:** T16.
- **Responsable:** Luz Karime.
- **Estado:** En progreso (2026-12-02). Hay chips de género y cuestionario de gustos; falta verificar filtros por año y texto libre (CP-02).

**Actividades:**

- [ ] Crear controles y validaciones de interfaz.
- [ ] Verificar criterios preparados para la solicitud.

**Resultado esperado y criterio de finalización:** CP-02 superado.

**Evidencia parcial (2026-12-02):** `GenreChips.tsx`, `TasteQuestionnaire.tsx`, `tasteProfile.ts` y `tasteProfile.test.ts`.

### T18 — Construir interfaz del chatbot

- **Objetivo:** Permitir conversación y refinamiento.
- **Requisitos relacionados:** RF-03, RF-12.
- **Archivos afectados:** `frontend/src/features/chat/`, `frontend/src/hooks/`.
- **Dependencias:** T17.
- **Responsable:** Luz Karime.
- **Estado:** Pendiente. No existe la interfaz de chat.

**Actividades:**

- [ ] Crear entrada de mensajes y representación de respuestas.
- [ ] Administrar contexto y preferencias vigentes con hooks.

**Resultado esperado y criterio de finalización:** Usuario puede enviar mensajes y ajustar preferencias.

**Evidencia prevista:** Prueba de componentes. Pendiente de obtención.

### T19 — Mostrar tarjetas de series

- **Objetivo:** Presentar recomendaciones verificadas.
- **Requisitos relacionados:** RF-08.
- **Archivos afectados:** `frontend/src/features/series/`, `frontend/src/components/`.
- **Dependencias:** T18.
- **Responsable:** Luz Karime.
- **Estado:** En progreso (2026-12-02). Tarjetas, carruseles y motivo implementados; falta verificar CP-12 y CP-13 (marcador neutro).

**Actividades:**

- [ ] Mostrar metadatos y motivo de recomendación.
- [ ] Mostrar carátula original o marcador neutro.

**Resultado esperado y criterio de finalización:** CP-12 y CP-13 superados.

**Evidencia parcial (2026-12-02):** `SeriesCard.tsx`, `SeriesPoster.tsx`, `SeriesRow.tsx`, `Carousel.tsx` y `Carousel.test.tsx`; el motivo se muestra como «Porque elegiste …».

### T20 — Construir vista de detalle

- **Objetivo:** Consultar información adicional.
- **Requisitos relacionados:** RF-09.
- **Archivos afectados:** `frontend/src/pages/`, `frontend/src/features/series/`.
- **Dependencias:** T19.
- **Responsable:** Luz Karime.
- **Estado:** En progreso (2026-12-02). Ficha de serie implementada; falta CP-15 porque aún no hay chat al que regresar.

**Actividades:**

- [ ] Mostrar detalle y gestionar datos no disponibles.
- [ ] Conservar conversación al regresar al chat.

**Resultado esperado y criterio de finalización:** CP-15 superado.

**Evidencia parcial (2026-12-02):** `SeriesDetail.tsx` y el caso de `App.test.tsx` que abre la ficha desde la búsqueda y cambia el país.

### T21 — Guardar y recuperar historial local

- **Objetivo:** Conservar conversaciones por navegador y perfil.
- **Requisitos relacionados:** RF-10, RNF-09.
- **Archivos afectados:** `frontend/src/features/chat/`, `frontend/src/utils/`.
- **Dependencias:** T18.
- **Responsable:** Luz Karime.
- **Estado:** Pendiente. Solo se guarda el perfil de gustos; no hay historial de conversaciones.

**Actividades:**

- [ ] Guardar y recuperar mensajes localmente.
- [ ] Gestionar almacenamiento bloqueado y continuar en memoria cuando sea posible.

**Resultado esperado y criterio de finalización:** CP-16, CP-17 y CP-23 superados.

**Evidencia prevista:** Pruebas de almacenamiento. Pendiente de obtención.

### T22 — Eliminar historial y contexto

- **Objetivo:** Borrar conversaciones de forma controlada.
- **Requisitos relacionados:** RF-11, RNF-09.
- **Archivos afectados:** `frontend/src/features/chat/`, `frontend/src/hooks/`.
- **Dependencias:** T21.
- **Responsable:** Luz Karime.
- **Estado:** Pendiente.

**Actividades:**

- [ ] Solicitar confirmación y limpiar almacenamiento y estado activo.
- [ ] Impedir que respuestas tardías restauren mensajes eliminados.

**Resultado esperado y criterio de finalización:** CP-18 y CP-19 superados.

**Evidencia prevista:** Prueba de recarga y respuesta tardía. Pendiente de obtención.

### T23 — Integrar frontend y backend

- **Objetivo:** Completar recorrido de consulta.
- **Requisitos relacionados:** RF-02, RF-03, RF-04, RF-06, RF-08, RF-09, RF-12.
- **Archivos afectados:** `frontend/src/services/`, `frontend/src/features/`.
- **Dependencias:** T15, T20, T22.
- **Responsable:** Luz Karime y Sebastian Morelo.
- **Estado:** En progreso (2026-12-02). El cliente del frontend ya llama a las rutas del backend (con `VITE_USE_MOCK_API=false`); falta verificar el recorrido completo y el flujo de chat y refinamiento.

**Actividades:**

- [ ] Conectar solicitudes REST con servicios del backend.
- [ ] Mostrar resultados validados y actualizar preferencias.

**Resultado esperado y criterio de finalización:** Consulta, refinamiento y detalle funcionan de extremo a extremo.

**Evidencia parcial (2026-12-02):** `src/services/seriesService.ts` (cliente REST con `AbortController` y errores estructurados), `recommendationService.ts` y `seriesService.test.ts`.

### T24 — Mostrar estados de carga y errores

- **Objetivo:** Informar estados sin bloquear la interfaz.
- **Requisitos relacionados:** RF-13, RNF-02, RNF-10.
- **Archivos afectados:** `frontend/src/components/`, `frontend/src/features/`.
- **Dependencias:** T23.
- **Responsable:** Luz Karime.
- **Estado:** En progreso (2026-12-02). Hay componentes de carga y error y mensajes de red; falta verificar CP-21 y CP-22 en el recorrido completo.

**Actividades:**

- [ ] Mostrar carga, errores, ausencia de resultados y reintento cuando corresponda.
- [ ] Finalizar carga ante errores o espera agotada.

**Resultado esperado y criterio de finalización:** CP-21 y CP-22 superados en recorrido completo.

**Evidencia parcial (2026-12-02):** `ErrorMessage.tsx`, `Skeleton.tsx` y el caso de `seriesService.test.ts` que muestra el error estructurado del backend.

### T25 — Adaptar interfaz y accesibilidad

- **Objetivo:** Garantizar uso en computador y móvil web.
- **Requisitos relacionados:** RNF-04, RNF-06, RNF-07, RNF-08.
- **Archivos afectados:** `frontend/src/components/`, `frontend/src/pages/`, `frontend/src/features/`.
- **Dependencias:** T24.
- **Responsable:** Luz Karime.
- **Estado:** En progreso (2026-12-02). Hay reglas de adaptación y lint de accesibilidad; no hay evidencia de CP-24 ni CP-29.

**Actividades:**

- [ ] Ajustar vistas a 360, 768 y 1280 px.
- [ ] Revisar teclado, foco, etiquetas y contraste.

**Resultado esperado y criterio de finalización:** CP-24 y CP-29 superados en entornos aprobados.

**Evidencia parcial (2026-12-02):** reglas `@media` en los CSS y `eslint-plugin-jsx-a11y` activo; sin mediciones a 360, 768 y 1280 px.

### T26 — Presentar privacidad y atribuciones

- **Objetivo:** Informar origen de datos y tratamiento del chat.
- **Requisitos relacionados:** RNF-09, RF-08.
- **Archivos afectados:** `frontend/src/pages/`, `docs/`.
- **Dependencias:** T02, T25.
- **Responsable:** Luz Karime.
- **Estado:** Pendiente. No existe la vista de privacidad y atribuciones.

**Actividades:**

- [ ] Mostrar atribuciones exigidas por proveedores.
- [ ] Explicar almacenamiento local y límites de eliminación frente a terceros.

**Resultado esperado y criterio de finalización:** Información visible y conforme a condiciones aprobadas.

**Evidencia prevista:** Revisión de textos y capturas. Pendiente de obtención.

## 7. Fase 4 — Pruebas

### T27 — Verificar seguridad y privacidad

- **Objetivo:** Comprobar protección de datos y credenciales.
- **Requisitos relacionados:** RNF-03, RNF-09.
- **Archivos afectados:** `../Bakcend-Miralune/app/core/`, `frontend/`, `../Bakcend-Miralune/tests/`.
- **Dependencias:** T26.
- **Responsable:** Luz Karime y Sebastian Morelo.
- **Estado:** Pendiente. Verificación preliminar: las claves solo se leen en el backend y el frontend solo usa variables `VITE_*` públicas; falta el informe formal (CP-25 y CP-26).

**Actividades:**

- [ ] Inspeccionar compilación, solicitudes y almacenamiento sin revelar secretos.
- [ ] Verificar CORS, HTTPS en producción y ausencia de persistencia de conversaciones en servidor.

**Resultado esperado y criterio de finalización:** CP-25 y CP-26 superados; controles aplicables verificados.

**Evidencia prevista:** Informe de seguridad sin secretos. Pendiente de obtención.

### T28 — Ejecutar pruebas unitarias y de integración

- **Objetivo:** Consolidar pruebas automatizadas.
- **Requisitos relacionados:** RNF-12, RF-02 a RF-13.
- **Archivos afectados:** `../Bakcend-Miralune/tests/`, `frontend/src/tests/`, `docs/`.
- **Dependencias:** T27.
- **Responsable:** Luz Karime y Sebastian Morelo.
- **Estado:** En progreso (2026-12-02). Hay pruebas automatizadas en ambos repositorios; falta consolidarlas y registrarlas.

**Actividades:**

- [ ] Ejecutar casos con proveedores simulados y pruebas reales autorizadas.
- [ ] Registrar resultados y defectos; no confundir simulación con datos reales.

**Resultado esperado y criterio de finalización:** Casos unitarios e integración aplicables registrados.

**Evidencia parcial (2026-12-02):** backend: 107 pruebas pasan con claves de relleno (2 de integración real excluidas por defecto; 6 fallan sin `ANTHROPIC_API_KEY`) y Ruff sin errores. Frontend: 34 pruebas Vitest, lint, Prettier y compilación correctos (Node 22.23).

### T29 — Verificar rendimiento

- **Objetivo:** Medir tiempos acordados.
- **Requisitos relacionados:** RNF-01, RNF-02.
- **Archivos afectados:** `docs/`.
- **Dependencias:** T28.
- **Responsable:** Luz Karime y Sebastian Morelo.
- **Estado:** Pendiente.

**Actividades:**

- [ ] Medir carga inicial, indicador y tiempo máximo de solicitud.
- [ ] Comparar con umbrales aprobados y registrar entorno.

**Resultado esperado y criterio de finalización:** CP-28 ejecutado y resultados comparados con objetivos aprobados.

**Evidencia prevista:** Registro de mediciones. Pendiente de obtención.

### T30 — Ejecutar aceptación y regresión

- **Objetivo:** Validar la totalidad del alcance.
- **Requisitos relacionados:** RF-01 a RF-13, RNF-01 a RNF-12.
- **Archivos afectados:** `docs/`, `../Bakcend-Miralune/tests/`, `frontend/src/tests/`.
- **Dependencias:** T29.
- **Responsable:** Luz Karime y Sebastian Morelo.
- **Estado:** Pendiente.

**Actividades:**

- [ ] Completar matriz CP-01 a CP-31 y CA-01 a CA-18, respetando casos condicionados.
- [ ] Corregir defectos bloqueantes en tareas vinculadas y repetir pruebas afectadas.

**Resultado esperado y criterio de finalización:** Todos los requisitos obligatorios aprobados tienen evidencia satisfactoria; casos no aplicables justificados.

**Evidencia prevista:** Matriz de pruebas y aceptación. Pendiente de obtención.

## 8. Fase 5 — Documentación y entrega

### T31 — Completar documentación

- **Objetivo:** Documentar instalación y funcionamiento.
- **Requisitos relacionados:** RNF-05, RNF-12, RNF-09.
- **Archivos afectados:** `README.md`, `docs/`.
- **Dependencias:** T30.
- **Responsable:** Luz Karime y Sebastian Morelo.
- **Estado:** Pendiente.

**Actividades:**

- [ ] Registrar versiones, configuración, ejecución y pruebas.
- [ ] Documentar atribuciones, privacidad y limitaciones conocidas.

**Resultado esperado y criterio de finalización:** Otro integrante puede ejecutar la aplicación siguiendo README.md.

**Evidencia prevista:** README revisado y registro de ejecución. Pendiente de obtención.

### T32 — Preparar entrega final

- **Objetivo:** Entregar aplicación revisada.
- **Requisitos relacionados:** RF-01 a RF-13, RNF-01 a RNF-12.
- **Archivos afectados:** `README.md`, `TASKS.md`, `docs/`.
- **Dependencias:** T31.
- **Responsable:** Luz Karime y Sebastian Morelo.
- **Estado:** Pendiente.

**Actividades:**

- [ ] Revisar restricciones, evidencias y repositorio.
- [ ] Preparar demostración y obtener aprobación de ambos responsables.

**Resultado esperado y criterio de finalización:** Definición de terminado de PROJECT_SPEC.md satisfecha y entrega aprobada.

**Evidencia prevista:** Acta de entrega y demostración. Pendiente de obtención.

## 9. Registro de errores

Agregar una fila por cada defecto detectado.

| ID | Error | Tarea relacionada | Estado |
|---|---|---|---|
| E-01 | Sin `ANTHROPIC_API_KEY`, un mensaje inválido a `POST /api/recommendations` devuelve 503 en lugar de 422 porque la dependencia del proveedor se resuelve antes de validar; 6 pruebas de `test_request_validation.py` fallan en un entorno limpio | T08 (RF-04, CP-04) | Abierto |
| E-02 | Series parecidas repetidas en bucle, una sola serie parecida y recomendadas sin anime cuando se elegía anime | T19, T20 (RF-15) | Resuelto el 2026-12-02 (Pull Request #13 en `Develop`; verificado manualmente y con pruebas Vitest) |

## 10. Resumen de avance

| Tarea | Responsable | Estado | Evidencia |
|---|---|---|---|
| T01 — Revisar y aprobar documentos | Equipo | Pendiente | Pendiente |
| T02 — Evaluar proveedores externos | Equipo | Pendiente | Pendiente |
| T03 — Seleccionar tecnologías y versiones | Equipo | Pendiente | Pendiente |
| T04 — Preparar repositorio | Equipo | En revisión | Obtenida |
| T05 — Preparar frontend | Luz Karime | En revisión | Obtenida |
| T06 — Preparar backend | Sebastian Morelo | En revisión | Obtenida |
| T07 — Definir contratos de intercambio | Sebastian Morelo | En revisión | Obtenida |
| T08 — Validar solicitudes | Sebastian Morelo | En progreso | Parcial |
| T09 — Integrar proveedor de series | Sebastian Morelo | En revisión | Obtenida |
| T10 — Aplicar filtro temporal | Sebastian Morelo | En revisión | Obtenida |
| T11 — Seleccionar y ordenar recomendaciones | Sebastian Morelo | En revisión | Obtenida |
| T12 — Integrar adaptador conversacional | Sebastian Morelo | En revisión | Obtenida |
| T13 — Refinar preferencias | Sebastian Morelo | En progreso | Parcial |
| T14 — Exponer operaciones de recomendación y detalle | Sebastian Morelo | En revisión | Obtenida |
| T15 — Controlar fallos externos | Sebastian Morelo | En progreso | Parcial |
| T16 — Construir inicio y navegación | Luz Karime | En progreso | Parcial |
| T17 — Construir filtros de preferencias | Luz Karime | En progreso | Parcial |
| T18 — Construir interfaz del chatbot | Luz Karime | Pendiente | Pendiente |
| T19 — Mostrar tarjetas de series | Luz Karime | En progreso | Parcial |
| T20 — Construir vista de detalle | Luz Karime | En progreso | Parcial |
| T21 — Guardar y recuperar historial local | Luz Karime | Pendiente | Pendiente |
| T22 — Eliminar historial y contexto | Luz Karime | Pendiente | Pendiente |
| T23 — Integrar frontend y backend | Luz Karime y Sebastian Morelo | En progreso | Parcial |
| T24 — Mostrar estados de carga y errores | Luz Karime | En progreso | Parcial |
| T25 — Adaptar interfaz y accesibilidad | Luz Karime | En progreso | Parcial |
| T26 — Presentar privacidad y atribuciones | Luz Karime | Pendiente | Pendiente |
| T27 — Verificar seguridad y privacidad | Luz Karime y Sebastian Morelo | Pendiente | Pendiente |
| T28 — Ejecutar pruebas unitarias y de integración | Luz Karime y Sebastian Morelo | En progreso | Parcial |
| T29 — Verificar rendimiento | Luz Karime y Sebastian Morelo | Pendiente | Pendiente |
| T30 — Ejecutar aceptación y regresión | Luz Karime y Sebastian Morelo | Pendiente | Pendiente |
| T31 — Completar documentación | Luz Karime y Sebastian Morelo | Pendiente | Pendiente |
| T32 — Preparar entrega final | Luz Karime y Sebastian Morelo | Pendiente | Pendiente |

## 11. Checklist final

- [ ] Tareas obligatorias terminadas y comprobadas.
- [ ] Requisitos implementados.
- [ ] Restricciones respetadas.
- [ ] Pruebas documentadas.
- [ ] Errores críticos resueltos.
- [ ] Código y documentación entregados.

## 12. Cierre

- **Estado del proyecto:** En desarrollo (actualizado el 2026-12-02).
- **Tareas completadas:** 0 de 32 según la regla 6 (ninguna tiene aún revisión cruzada registrada); 9 en revisión, 11 en progreso y 12 pendientes.
- **Pruebas ejecutadas:** automatizadas, 107 en el backend (proveedores simulados) y 34 en el frontend; las pruebas reales de integración, rendimiento, accesibilidad y aceptación siguen pendientes.
- **Errores pendientes:** 1 abierto (E-01); ver sección 9.
- **Observaciones:** la implementación avanzó antes de aprobar T01 a T03; las ampliaciones RF-14 a RF-17 y las desviaciones D-01 a D-07 (PLAN.md §18) requieren decisión del equipo, igual que tecnologías, proveedores, alcance móvil y RN-05. Asignación: Luz Karime (frontend) y Sebastian Morelo (backend).
