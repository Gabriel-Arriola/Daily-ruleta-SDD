# Delta for csv-import

## ADDED Requirements

### Requirement: TableroCSVImporter MUST extend CSVImporter pattern

El importer DEBE reutilizar el patrón existente de CSVImporter para parseo.

#### Scenario: Reuse CSVImporter.parse() for tasks

- GIVEN archivo CSV con formato tareas
- WHEN TableroCSVImporter.parse() es invocado
- THEN usa CSVImporter.parse() internamente
- AND valida columnas: devId, texto, completada

#### Scenario: Handle malformed task CSV

- GIVEN CSV con columnas faltantes o corruptas
- WHEN se intenta importar
- THEN muestra error con columnas esperadas
- AND no modifica estado del Tablero

### Requirement: TableroCSVImporter MUST validate CSV structure

El importer DEBE validar estructura del CSV antes de procesar.

#### Scenario: Missing required columns

- GIVEN CSV sin columna "devId"
- WHEN se intenta importar
- THEN rechaza con mensaje "Columna devId requerida"
- AND no procesa datos

#### Scenario: Invalid completada value

- GIVEN CSV con valor "completada" diferente a true/false
- WHEN se intenta importar
- THEN interpreta cualquier valor no-vacío como true
- AND valores vacíos como false
