# Gestión de configuración

## Estrategia de ramas

`main` contiene la versión estable e integrada. Cada mejora, corrección o cambio documental se trabaja en una rama independiente creada desde la versión actualizada de `main`:

| Tipo de cambio | Prefijo | Ejemplo |
| --- | --- | --- |
| Nueva funcionalidad | `feature/` | `feature/registro-clientes` |
| Corrección | `fix/` | `fix/validacion-repuestos` |
| Documentación o mantenimiento | `docs/` o `chore/` | `docs/flujo-configuracion` |

Las ramas de trabajo no se incorporan directamente a `main`. Se abre un pull request hacia `main` para describir el cambio y permitir revisar el diff, el alcance y las pruebas. La revisión debe confirmar que el cambio es comprensible, no introduce efectos no deseados y cumple los criterios de aceptación. El workflow de GitHub Actions debe completar sus pruebas antes de integrar el pull request. En las opciones del repositorio se recomienda proteger `main` para exigir pull requests y validaciones aprobadas.

## Flujo de trabajo

Desde PowerShell, el flujo individual de trabajo es:

```powershell
git switch main
git pull --ff-only origin main
git switch -c feature/descripcion-corta
# Realizar y probar el cambio
git add ruta\del\archivo
git commit -m "feat: describir el cambio"
git push -u origin feature/descripcion-corta
```

Los mensajes de commit deben ser breves, técnicos y específicos. Se pueden usar prefijos como `feat:`, `fix:`, `docs:`, `test:` y `chore:` para identificar el propósito. Un pull request relaciona la rama, sus commits, la revisión y los resultados de CI con la incorporación a `main`. Después de la aprobación y de superar las validaciones, se integra mediante GitHub y se elimina la rama de trabajo.

## Versiones y trazabilidad

Las versiones publicadas se identifican con etiquetas anotadas siguiendo `vMAJOR.MINOR.PATCH`:

- `MAJOR`: cambios incompatibles.
- `MINOR`: funcionalidad nueva compatible.
- `PATCH`: correcciones compatibles.

La etiqueta se crea sobre el commit de `main` que representa la versión integrada:

```powershell
git switch main
git pull --ff-only origin main
git tag -a v1.0.0 -m "Version 1.0.0"
git push origin v1.0.0
```

Antes de reutilizar un número, se debe comprobar que la etiqueta no exista. La etiqueta permite recuperar exactamente el estado del código que se entregó.

## Reflexión técnica

La gestión de configuración mantiene una relación verificable entre cada cambio, su autoría, la revisión, las pruebas y la versión publicada. Las ramas aíslan el trabajo en curso de la versión estable; los commits pequeños y descriptivos facilitan entender y revertir cambios; y los pull requests hacen visible el razonamiento del equipo antes de integrar código. Al exigir pruebas automatizadas y etiquetar los estados liberados, se reducen regresiones y se facilita reproducir una entrega o investigar un defecto. Este proceso también distribuye el conocimiento entre colaboradores y evita que la estabilidad dependa de cambios directos y difíciles de rastrear en `main`.
