# MotoGestión

Aplicación web para administrar clientes, motocicletas, órdenes de servicio, estados de reparación e inventario de repuestos.

## Objetivo

Centralizar la información del taller para organizar clientes, motocicletas, reparaciones, trabajos realizados y repuestos utilizados.

## Funcionalidades principales

- Gestión de clientes.
- Registro de motocicletas y asociación con sus propietarios.
- Creación y seguimiento de órdenes de servicio.
- Registro de trabajos y repuestos.
- Consulta del historial de una motocicleta.
- Inventario básico de repuestos.

## Arquitectura

El proyecto tiene una arquitectura cliente-servidor:

- Frontend: HTML, CSS y JavaScript nativo.
- Backend: Node.js y Express.
- Base de datos: MySQL.
- Seguridad: autenticación por JWT.
- Pruebas: Jest.
- Integración continua: GitHub Actions.

## Requisitos

- Node.js 18 o posterior y npm.
- MySQL 8 o posterior.

## Instalación en Windows (PowerShell)

1. Crea la base de datos:

   ```powershell
   cmd /c "mysql -u root -p < database\motogestion.sql"
   ```

2. Instala las dependencias y configura el entorno:

   ```powershell
   cd backend
   npm.cmd install
   Copy-Item .env.example .env
   ```

3. Edita `backend\.env` con las credenciales de MySQL y genera un `JWT_SECRET` de al menos 24 caracteres.

4. Crea el usuario inicial:

   ```powershell
   npm.cmd run seed:admin
   ```

5. Inicia la aplicación:

   ```powershell
   npm.cmd start
   ```

6. Abre `http://localhost:3000`.

## API principal

- `POST /api/auth/login`
- `/api/clientes`
- `/api/motocicletas`
- `/api/ordenes`
- `/api/ordenes/:id/trabajos`
- `/api/ordenes/:id/repuestos`
- `/api/ordenes/historial/:motocicletaId`
- `/api/repuestos`
- `GET /api/salud`

Los endpoints de gestión requieren el token Bearer devuelto por el inicio de sesión.

## Integración continua

El proyecto utiliza **GitHub Actions** porque se integra directamente con el repositorio y permite automatizar las validaciones sin instalar un servidor CI adicional.

El workflow se encuentra en [.github/workflows/ci.yml](.github/workflows/ci.yml). Se activa al publicar cambios en `main` o `master`, al crear una solicitud de cambios y mediante ejecución manual.

La estrategia de ramas, revisión de cambios y etiquetado de versiones se describe en [docs/gestion-configuracion.md](docs/gestion-configuracion.md).

### Cambio utilizado para la validación

Se incorporó la utilidad `enteroNoNegativo` en `backend/src/utils/validaciones.js` y se reutilizó en el registro y actualización de repuestos. La modificación rechaza existencias negativas o decimales y conserva los enteros válidos.

### Etapas del flujo

1. Obtención limpia del código.
2. Configuración de Node.js 20.
3. Instalación reproducible con `npm ci`.
4. Ejecución de pruebas Jest y generación de cobertura.
5. Publicación de `backend/coverage` como artefacto `cobertura-motogestion`.

### Ejecución local

```powershell
cd backend
npm.cmd run test:ci
```

Resultado verificado: 1 suite aprobada y 12 pruebas aprobadas. El reporte HTML se genera en `backend/coverage/lcov-report/index.html`.

## Planificación

Las issues y el tablero de avance se gestionan desde GitHub:

- Tablero: https://github.com/users/100085763/projects/1
- Repositorio: https://github.com/100085763/MotoGestion
