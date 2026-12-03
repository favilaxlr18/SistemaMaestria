# TallerControl · Sistema de Control de Vehículos en un Taller Mecánico

Aplicación web full-stack para gestionar el ciclo completo de un vehículo en un taller mecánico: recepción, asignación de mecánicos, diagnóstico, servicios, refacciones, bitácora de estados, entrega/pago, historial por placa o VIN, reportes operativos y administración de usuarios.

Desarrollado para la materia **Modelado Conceptual de Aplicaciones Web** (Tecnológico Nacional de México · Instituto Tecnológico de Zacatecas).

---

## Tecnologías utilizadas

- **Backend:** Node.js, Express, TypeScript, MongoDB (Mongoose), Zod, JWT, bcryptjs
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Zod, Lucide Icons
- **Base de datos:** MongoDB (con respaldo automático integrado de `mongodb-memory-server` en desarrollo si no hay MongoDB local corriendo)

---

## Estructura del proyecto

```text
SistemaMaestria/
├── backend/                  # API REST en Node.js + Express + MongoDB + Zod
│   ├── src/
│   │   ├── config/           # Conexión a MongoDB, env con Zod y auto-seed
│   │   ├── controllers/      # Controladores HTTP
│   │   ├── middlewares/      # Auth JWT, roles, validación Zod, errores
│   │   ├── models/           # Esquemas de Mongoose
│   │   ├── routes/           # Definición de rutas /api
│   │   ├── services/         # Lógica de negocio y notificaciones
│   │   ├── validators/       # Esquemas de validación Zod
│   │   ├── seed.ts           # Script de carga inicial de datos (seed)
│   │   └── server.ts         # Punto de entrada del servidor
│   ├── .env.example
│   └── package.json
├── frontend/                 # Aplicación web en Next.js
│   ├── src/
│   │   ├── app/              # Páginas (App Router)
│   │   ├── components/       # AppShell, OrderStepper, StatusBadge, ToastProvider
│   │   └── services/         # Cliente HTTP hacia la API
│   ├── .env.local.example
│   └── package.json
└── package.json              # Scripts raíz con concurrently
```

---

## Requisitos previos

- **Node.js** v20 o superior (`node -v`)
- **npm** v10 o superior (`npm -v`)
- **Git**
- **MongoDB** local (puerto `27017`) o una cuenta gratuita en [MongoDB Atlas](https://www.mongodb.com/atlas) *(opcional en desarrollo: si no tienes MongoDB local activo, el backend inicia automáticamente una instancia integrada en memoria)*.

---

## Instalación paso a paso

### 1. Clonar el repositorio

```bash
git clone https://github.com/favilaxlr18/SistemaMaestria.git
cd SistemaMaestria
```

### 2. Instalar dependencias (raíz, backend y frontend)

```bash
npm run install:all
```

### 3. Configurar variables de entorno

Copia los archivos de ejemplo en `backend/` y `frontend/`:

**Windows (PowerShell):**
```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.local.example frontend\.env.local
```

**macOS / Linux:**
```bash
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

Revisa `backend/.env`:
```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/tallercontrol
JWT_SECRET=tallercontrol_super_secret_key_2026_maestria
JWT_EXPIRES_IN=12h
CORS_ORIGIN=http://localhost:3000
```
*(Si usas MongoDB Atlas, reemplaza `MONGODB_URI` con tu cadena `mongodb+srv://...`)*

Revisa `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 4. Cargar datos iniciales (Seed)

Si tienes MongoDB local o Atlas configurado, ejecuta el seed para poblar la base de datos con usuarios, clientes, vehículos, catálogo de refacciones y órdenes de ejemplo:

```bash
npm run seed
```

> **Nota:** Si ejecutas el proyecto sin MongoDB local activo, el backend levantará automáticamente el servidor integrado de desarrollo y cargará el mismo seed al iniciar si la base está vacía.

### 5. Ejecutar el proyecto en desarrollo

Desde la raíz del proyecto:

```bash
npm run dev
```

Esto levantará ambos servicios en paralelo:
- **Frontend (Next.js):** http://localhost:3000
- **Backend (API REST):** http://localhost:4000/api/health

---

## Cuentas creadas por el Seed

Todas las cuentas de prueba utilizan la contraseña **`123456`**:

| Rol | Nombre | Correo | Permisos principales |
| --- | --- | --- | --- |
| **Administrador** | Miguel Favila | `admin@tallercontrol.mx` | Control total, asignar mecánicos, reportes, usuarios |
| **Recepcionista** | Laura Méndez | `recepcion@tallercontrol.mx` | Clientes, vehículos, nuevo ingreso, entrega y pago, historial |
| **Mecánico** | Carlos Ramírez | `mecanico@tallercontrol.mx` | Mis órdenes, diagnóstico, servicios, refacciones, cambio de estado |
| **Mecánico** | Jorge Hernández | `jorge@tallercontrol.mx` | Mis órdenes, diagnóstico, servicios, refacciones, cambio de estado |

### Datos de prueba incluidos en el Seed
- **3 clientes** con sus **3 vehículos** (`ZAC-482-A`, `ZAC-915-B`, `ZAC-307-C`).
- **6 refacciones** en catálogo con precio unitario.
- **3 órdenes de servicio** en distintos estados (`RECIBIDO`, `EN_REPARACION`, `TERMINADO`) para probar todos los flujos de los casos de uso **CU-01 a CU-10**.

---

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run install:all` | Instala dependencias en raíz, `backend` y `frontend` |
| `npm run seed` | Carga los datos iniciales en MongoDB |
| `npm run dev` | Levanta API (`:4000`) y Web (`:3000`) simultáneamente |
| `npm run dev:backend` | Levanta únicamente el backend |
| `npm run dev:frontend` | Levanta únicamente el frontend |
| `npm run build` | Compila TypeScript del backend y build de producción de Next.js |
