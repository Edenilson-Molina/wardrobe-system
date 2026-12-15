# Procedimiento de respaldo y restauración — PostgreSQL

Este documento cubre el requerimiento `RNF-06` para realizar copias de
seguridad y restauraciones de la base de datos de **Wardrobe** en
entornos con Docker Compose.

## 1. Generar respaldo lógico (`pg_dump`)

Desde la carpeta `backend/` (`clothes-system/backend/`), con el
contenedor `wardrobe-postgres` en ejecución:

```powershell
New-Item -ItemType Directory -Force -Path .\backups | Out-Null
$fecha = Get-Date -Format "yyyyMMdd-HHmmss"
docker exec wardrobe-postgres pg_dump -U postgres -d wardrobe_db -Fc `
  -f "/tmp/wardrobe-$fecha.dump"
docker cp "wardrobe-postgres:/tmp/wardrobe-$fecha.dump" `
  ".\backups\wardrobe-$fecha.dump"
docker exec wardrobe-postgres rm "/tmp/wardrobe-$fecha.dump"
```

-   El formato personalizado (`-Fc`) comprime el respaldo y permite
    restauración selectiva con `pg_restore`.
-   Conservar los respaldos fuera de la carpeta del repositorio o en
    almacenamiento externo periódico.

## 2. Verificar integridad del respaldo

```powershell
docker exec -i wardrobe-postgres pg_restore --list `
  < .\backups\wardrobe-YYYYMMDD-HHMMSS.dump
```

Si el comando lista las tablas y objetos sin errores, el archivo es
legible.

## 3. Restaurar respaldo (`pg_restore`)

Para restaurar en una base limpia o reemplazar el contenido actual:

```powershell
$archivo = ".\backups\wardrobe-YYYYMMDD-HHMMSS.dump"
docker cp $archivo wardrobe-postgres:/tmp/restore.dump
docker exec wardrobe-postgres pg_restore -U postgres -d wardrobe_db `
  --clean --if-exists --no-owner /tmp/restore.dump
docker exec wardrobe-postgres rm /tmp/restore.dump
```

## 4. Prueba recomendada antes de pasar a producción

1.  Crear una base temporal o levantar un contenedor limpio.
2.  Ejecutar `pg_restore` con un archivo real de respaldo.
3.  Verificar conteos de registros y arranque de `Wardrobe.API`.
