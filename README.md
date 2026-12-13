# MotoGestión

Aplicación web para administrar clientes, motocicletas, órdenes de servicio, estados de reparación e inventario de repuestos. El frontend utiliza HTML, CSS y JavaScript nativo; Express sirve los archivos estáticos y la API REST.

## Requisitos

- Node.js 18 o posterior y npm
- MySQL 8 o posterior

## Instalación en Windows (PowerShell)

1. Crea la base de datos importando el esquema desde la raíz del proyecto:

   ```powershell
   cmd /c "mysql -u root -p < database\motogestion.sql"
   ```

2. Instala las dependencias del backend y configura el entorno:

   ```powershell
   cd backend
   npm.cmd install
   Copy-Item .env.example .env
   ```

3. Edita `backend\.env` con las credenciales de MySQL. Cambia `JWT_SECRET` por una clave aleatoria de al menos 24 caracteres y configura un usuario y contraseña de administrador.

4. Crea el usuario inicial (la contraseña se guarda cifrada con bcrypt):

   ```powershell
   npm.cmd run seed:admin
   ```

5. Inicia el servidor:

   ```powershell
   npm.cmd start
   ```

6. Abre `http://localhost:3000` e inicia sesión con `ADMIN_USER` y `ADMIN_PASSWORD` configurados en `.env`.

En desarrollo puedes usar `npm.cmd run dev`. El servidor sirve simultáneamente la API bajo `/api` y el frontend estático desde `frontend/`.

## API principal

- `POST /api/auth/login`
- `/api/clientes`: listar/buscar, consultar, crear y actualizar
- `/api/motocicletas`: listar, filtrar por cliente y registrar
- `/api/ordenes`: listar, consultar, crear y actualizar estado
- `/api/ordenes/:id/trabajos` y `/api/ordenes/:id/repuestos`: registrar los trabajos y repuestos de una reparación
- `/api/ordenes/historial/:motocicletaId`: historial completo de una motocicleta
- `/api/repuestos`: consultar, registrar y actualizar inventario
- `GET /api/salud`: verificación básica del servicio

Los endpoints de gestión requieren el token Bearer devuelto por el inicio de sesión.

## Integración continua

El proyecto utiliza **GitHub Actions** porque el código puede alojarse en GitHub sin instalar servidores CI adicionales y el flujo se ejecuta sobre `ubuntu-latest`.

El workflow está definido en [.github/workflows/ci.yml](.github/workflows/ci.yml). Se activa al publicar cambios en `main` o `master`, al abrir una solicitud de cambios y mediante ejecución manual.

### Cambio validado

Se incorporó la utilidad `enteroNoNegativo` en `backend/src/utils/validaciones.js` y se reutilizó en el registro y actualización de repuestos. Esta modificación centraliza la validación de existencias: rechaza valores negativos o decimales y conserva el entero válido.

### Validación automatizada

El flujo realiza las siguientes acciones:

1. Descarga una copia limpia del repositorio.
2. Configura Node.js 20.
3. Instala dependencias reproducibles con `npm ci`.
4. Ejecuta las pruebas Jest y genera cobertura.
5. Publica `backend/coverage` como artefacto denominado `cobertura-motogestion`.

Para reproducir la ejecución local:

```powershell
cd backend
npm.cmd run test:ci
```

Ejecución local verificada: 1 suite aprobada y 12 pruebas aprobadas. El reporte HTML de cobertura se genera en `backend/coverage/lcov-report/index.html`.
