# Delta for tablero

## ADDED Requirements

### Requirement: TableroCSVExporter MUST export full session state

El exporter DEBE serializar participantes + tareas a CSV para descarga.

#### Scenario: Export full session to CSV

- GIVEN Tablero con participantes "dev1", "dev2" y tareas asociadas
- WHEN usuario clickea "Exportar CSV"
- THEN descarga archivo CSV con columns: `devId,texto,completada`
- AND una fila por cada tarea en el sistema

#### Scenario: Export with no tasks

- GIVEN Tablero con participantes pero sin tareas
- WHEN usuario clickea "Exportar CSV"
- THEN descarga CSV con headers pero sin filas de datos

### Requirement: TableroCSVImporter MUST parse CSV into Tablero state

El importer DEBE parsear CSV y actualizar estado del Tablero.

#### Scenario: Import participants+tasks from CSV

- GIVEN CSV con devIds existentes en el sistema
- WHEN usuario importa CSV
- THEN agrega/actualiza tareas según devId
- AND mantiene tareas existentes de otros devs

#### Scenario: Import tasks only for existing participants

- GIVEN CSV con tareas de dev1, dev2
- WHEN dev1 existe pero dev3 no
- THEN importa tareas de dev1, dev2
- AND ignora filas de dev3 con mensaje info

#### Scenario: Full session restore from CSV

- GIVEN CSV exportado previamente con tareas
- WHEN usuario importa CSV (con opcion "reemplazar")
- THEN limpia tablero actual
- AND restaura estado completo del CSV

### Requirement: TableroManager MUST remove orphaned tasks on participant removal

El Tablero DEBE eliminar tareas huérfanas cuando se remueve un participante.

#### Scenario: Orphan cleanup on participant removal

- GIVEN Tablero con dev1 имеющий tareas ["t1", "t2"]
- WHEN dev1 es removido del sistema
- THEN elimina automaticamente ["t1", "t2"]
- AND actualiza UI

### Requirement: TableroManager SHOULD support "Clear All" option

El Tablero DEBE permitir limpiar todas las tareas.

#### Scenario: Clear all tasks

- GIVEN Tablero con múltiples tareas
- WHEN usuario clickea "Limpiar Todo"
- THEN elimina todas las tareas
- AND mantiene participantes

---

## MODIFIED Requirements

### Requirement: TableroManager MUST display tasks per developer

(Previously: Simple display of tasks grouped by devId)

El Tablero DEBE mostrar tareas agrupadas por desarrollador Y soportar restauracion desde CSV.

#### Scenario: Initial state with no data

- GIVEN no existe data en LocalStorage
- WHEN app carga
- THEN muestra Tablero vacío
- AND muestra botones de importar/crear tarea

#### Scenario: Restore from LocalStorage

- GIVEN existe data previa en LocalStorage
- WHEN app carga
- THEN restaura ultimo estado del Tablero
