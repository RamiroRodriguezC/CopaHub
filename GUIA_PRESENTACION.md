# TourneyFy — Guía de Presentación y Entorno de Demo

Este documento resume el entorno controlado de datos (`npm run db:demo`) preparado para la presentación final del proyecto, junto con las credenciales, la función de cada torneo, el guion paso a paso y el comando para restaurar la base de datos.

---

## 1. Usuarios clave (Password para todos: `123456`)

| Rol | Email | Nombre | Función en la presentación |
| :--- | :--- | :--- | :--- |
| **Organizador** | `organizador@tourneyfy.com` | Martín Organizador | Dueño y organizador de **los 6 torneos**. Permite aprobar inscripciones, generar fixtures, cerrar torneos y cargar planillas. |
| **Capitán del equipo** | `capitan@tourneyfy.com` | Lucas Capitán | Dueño de **Atlético Demo F7** (código **`DEMO26`**). Permite mostrar el plantel actualizado cuando te unís e inscribir el equipo a un torneo. |
| **Árbitro / Planillero** | `arbitro@tourneyfy.com` | Sofía Planillera | `MODERADOR` en los 3 torneos `EN_CURSO` (*Copa Finalizadora F7*, *Liga Básquet*, *Copa Handball*). Ideal para loguear en el **celular** y mostrar la carga de planilla **offline**. |
| **"Yo" (tu perfil)** | *(Se registra en vivo)* | *(Tu nombre)* | Se crea desde `/register` durante la presentación para mostrar creación de perfil, edición de datos, perfil público y unión a un equipo por código. |

---

## 2. Equipo para unirte e inscribir

- **Nombre:** Atlético Demo F7 (`FUTBOL_7`)
- **Capitán / Dueño:** `capitan@tourneyfy.com`
- **Código de invitación:** **`DEMO26`** (activo hasta 2027)
- **Estado inicial:** Tiene 6 jugadores en el plantel y **no está inscripto en ningún torneo**.
- **Uso en la demo:**
  1. Con tu usuario nuevo ("yo"), vas a **Unirme a un equipo** e ingresás `DEMO26`.
  2. Con `capitan@tourneyfy.com`, mostrás que apareciste en el plantel e inscribís el equipo en **Torneo Relámpago F7 2026**.

---

## 3. Los 6 Torneos (todos formato Liga / `ROUND_ROBIN`, organizados por `organizador@tourneyfy.com`)

| Torneo | Deporte | Estado | Equipos / Partidos | Función en la presentación |
| :--- | :--- | :--- | :--- | :--- |
| **Torneo Relámpago F7 2026** | Fútbol 7 | `PUBLICADO` | 5 equipos (cupo 10), 0 jornadas | **Inscripción + Aprobación:** Inscribís a *Atlético Demo F7* como capitán y lo aprobás como organizador. |
| **Copa Apertura F7 2026** | Fútbol 7 | `PUBLICADO` | 8 equipos confirmados, 0 jornadas | **Generar Fixture directo:** Entrás como organizador y generás el fixture automático con un clic sin tener que inscribir nada antes. |
| **Copa Finalizadora F7 2026** | Fútbol 7 | `EN_CURSO` | 6 equipos, 5 jornadas (14 jugados, **1 pendiente**) | **Cierre de torneo:** Cargás la planilla del último partido pendiente y mostrás cómo se cierra el torneo y se corona al campeón. |
| **Copa Invierno F7 2026** | Fútbol 7 | `FINALIZADO` | 8 equipos, 7 jornadas (28/28 jugados) | **Torneo terminado:** Mostrás tabla final, goleadores y el campeón coronado (**Los Matadores FC**). |
| **Liga Básquet Primavera 2026** | Básquetbol | `EN_CURSO` | 8 equipos, 7 jornadas (14 jugados, 14 programados) | **Multideporte (Básquet):** Mostrás tabla y planilla adaptada a Básquet (canastas de 2, triples, tiros libres, faltas). |
| **Copa Metropolitana Handball 2026** | Handball | `EN_CURSO` | 8 equipos, 7 jornadas (13 jugados, 15 programados) | **Multideporte (Handball) + Offline:** Mostrás el 3er deporte y usás uno de sus partidos programados desde el **celular** con `arbitro@tourneyfy.com` cortando la conexión. |

---

## 4. Guion paso a paso recomendado

1. **Vista pública (`/torneos`):**
   - Filtrar y mostrar torneos de los **3 deportes** (Fútbol 7, Básquetbol, Handball).
   - Entrar a **Copa Invierno F7 2026** (`FINALIZADO`) para mostrar un torneo terminado con su campeón (**Los Matadores FC**), tabla de posiciones y goleadores.
2. **Crear y editar perfil ("yo"):**
   - Registrar un usuario nuevo desde `/register`.
   - Ir a Configuración (`/dashboard/config`) para editar datos del perfil (bio, teléfono, intereses deportivos).
   - Mostrar la vista pública del perfil (`/user/:userId`).
3. **Unirse a un equipo con código:**
   - Ir a `/dashboard/teams` → **Unirme a un equipo** → ingresar **`DEMO26`**.
   - Verificar la incorporación al plantel de **Atlético Demo F7**.
4. **Inscribir el equipo a un torneo y aprobarlo:**
   - Iniciar sesión como `capitan@tourneyfy.com` → mostrar el plantel actualizado → inscribir a **Atlético Demo F7** en **Torneo Relámpago F7 2026**.
   - Iniciar sesión como `organizador@tourneyfy.com` → ir a solicitudes del torneo → **aprobar** la inscripción.
5. **Generar el fixture automático:**
   - Con `organizador@tourneyfy.com`, entrar a **Copa Apertura F7 2026** (8 equipos listos) y ejecutar **Generar Fixture** para mostrar la creación automática de jornadas, cruces, horarios y canchas.
6. **Cargar planillas multideporte y cerrar un torneo:**
   - Entrar a **Liga Básquet Primavera 2026** para mostrar cómo la planilla adapta sus eventos al deporte (canastas, triples, tiros libres, faltas).
   - Entrar a **Copa Finalizadora F7 2026**, cargar el resultado del **único partido pendiente** y mostrar el cierre automático del torneo con coronación del campeón.
7. **Modo Offline desde el celular (Local-first + Dexie):**
   - Iniciar sesión en el celular con `arbitro@tourneyfy.com`.
   - Abrir un partido `PROGRAMADO` de **Copa Metropolitana Handball 2026**.
   - Cortar Wi-Fi / datos móviles (mostrar el banner offline).
   - Cargar goles/tarjetas en la planilla y guardar (queda en la cola de sincronización local en IndexedDB/Dexie).
   - Volver a conectar internet y mostrar la sincronización automática hacia el servidor y la actualización en la computadora.

---

## 5. Cómo restaurar la base de datos antes de presentar

Cada vez que termines de ensayar y quieras dejar la base exactamente en este estado limpio inicial, ejecutá desde la carpeta `backend`:

```bash
cd backend
npm run db:demo
```

> **Nota:** Este comando limpia las colecciones y vuelve a cargar únicamente el entorno controlado de presentación definido en `backend/scripts/seed-demo.js` (3 deportes, 7 canchas, 144 usuarios, 25 equipos, 6 torneos y 99 partidos). Los datos de desarrollo anteriores en `backend/src/seeds/` siguen intactos por separado (`npm run db:reset`).
