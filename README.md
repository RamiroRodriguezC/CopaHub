# TourneyFy (CopaHub)

Plataforma web y móvil para la gestión integral de torneos deportivos multideporte (**Fútbol 7**, **Básquetbol** y **Handball**).

Proyecto final para la materia **Seminario** del **INSPT**.

## Funcionalidades principales

- **Torneos multideporte:** exploración pública con filtros por deporte, tablas de posiciones, goleadores/estadísticas y cierre automático con coronación de campeón.
- **Equipos e inscripciones:** creación de equipos, incorporación mediante código de invitación, solicitudes de inscripción y aprobación por parte del organizador.
- **Generación automática de fixture:** creación de jornadas, cruces, horarios y canchas a partir de los equipos inscriptos.
- **Planillas dinámicas:** eventos adaptados a cada deporte (goles, tarjetas, canastas, triples, tiros libres, faltas, etc.).
- **Modo offline-first:** carga de planillas sin conexión usando **IndexedDB (Dexie)** con cola de sincronización automática al recuperar internet.
- **App Android:** empaquetado del frontend con **Capacitor** para uso en dispositivos móviles.

## Stack tecnológico

- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcrypt
- **Frontend:** React 19, Vite, Material UI (MUI), React Router, Axios, Dexie
- **Mobile:** Capacitor (`@capacitor/android`, `@capacitor/network`)

## Estructura del repositorio

```text
.
├── backend/    # API REST, modelos de datos, lógica de negocio y seeds
└── frontend/   # Aplicación web (React + Vite) y proyecto Android (Capacitor)
```

## Cómo ejecutar el proyecto localmente

### 1. Backend

```bash
cd backend
npm install
npm run dev
```

Configurar previamente las variables de entorno en `backend/.env` (conexión a MongoDB, `JWT_SECRET`, puerto, etc.).

Scripts útiles de base de datos:
- `npm run db:seed` — carga datos iniciales.
- `npm run db:reset` — reinicia y vuelve a cargar los datos iniciales.
- `npm run db:demo` — carga datos de demostración.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Configurar previamente las variables de entorno en `frontend/.env` (URL de la API).

### 3. App Android (Capacitor)

```bash
cd frontend
npm run build
npx cap sync android
```

Luego abrir `frontend/android` con Android Studio para compilar e instalar en el dispositivo.
