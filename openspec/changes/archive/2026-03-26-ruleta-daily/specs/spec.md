# Specification: Ruleta Daily Web

## Purpose

Sistema de daily standup con ruleta visual, timer regresivo, gestión de tareas por desarrollador y persistencia local.

---

## Domain: csv-import

### Requirement: CSV Parser MUST accept valid CSV with names

El parser DEBE aceptar archivos CSV con formato válido y extraer nombres de participantes.

#### Scenario: Importación exitosa con header "nombre"

- GIVEN archivo CSV con header "nombre" y 10 filas de nombres
- WHEN CSVImporter.parse() es invocado
- THEN retorna array con 10 nombres limpios (trimmed)
- AND los nombres vacíos son ignorados

#### Scenario: Auto-detección de delimitador

- GIVEN archivo CSV con delimitador ";" o ","
- WHEN CSVImporter.parse() es invocado
- THEN detecta correctamente el delimitador usado

### Requirement: CSV Parser SHOULD handle empty CSV gracefully

El parser DEBE manejar CSVs vacíos sin lanzar errores críticos.

#### Scenario: CSV vacío

- GIVEN archivo CSV sin datos (solo header o vacío)
- WHEN CSVImporter.parse() es invocado
- THEN retorna array vacío
- AND muestra mensaje informativo al usuario

### Requirement: CSV Parser MAY reject invalid files

El parser PUEDE rechazar archivos sin formato reconocible.

#### Scenario: Archivo corrupto

- GIVEN archivo binario o sin estructura CSV válida
- WHEN CSVImporter.parse() es invocado
- THEN lanza error con mensaje claro
- AND UI muestra feedback de error

---

## Domain: ruleta

### Requirement: RondaManager MUST select participants without repetition

El gestor DEBE seleccionar participantes sin repetición hasta que todos hayan participado.

#### Scenario: Roulette normal con 5 participantes

- GIVEN 5 participantes importados
- WHEN usuario inicia ronda
- THEN selecciona participante aleatorio que NO ha participado esta ronda

#### Scenario: Reshuffle cuando todos participaron

- GIVEN todos los 5 participantes ya participated
- WHEN se solicita siguiente participante
- THEN reinicia el historial de participantes
- AND muestra animación de reshuffle

### Requirement: RondaManager SHOULD handle edge cases with 1-2 participants

El gestor DEBE manejar casos con 1-2 participantes sin animación de ruleta.

#### Scenario: Un solo participante

- GIVEN solo 1 participante
- WHEN usuario inicia ruleta
- THEN muestra nombre directamente sin animación

#### Scenario: Dos participantes

- GIVEN 2 participantes
- WHEN usuario inicia ruleta
- THEN muestra nombre directamente sin animación

---

## Domain: timer

### Requirement: TimerManager MUST countdown from configured time

El timer DEBE contar regresivamente desde el tiempo configurado.

#### Scenario: Timer estándar de 2 minutos

- GIVEN tiempo configurado en 120 segundos
- WHEN usuario inicia timer
- THEN muestra countdown 2:00 -> 1:59 -> ...
- AND actualiza display cada segundo

#### Scenario: Timer drift correction

- GIVEN timer corriendo en background tab
- WHEN usuario vuelve a la pestaña
- THEN corrige drift usando Date.now() como anchor
- AND muestra tiempo correcto

### Requirement: TimerManager MUST emit beep at zero

El timer DEBE emitir beep audible al llegar a cero.

#### Scenario: Timer llega a cero

- GIVEN timer en 1 segundo
- WHEN timer llega a 0
- THEN reproduce beep mediante Web Audio API
- AND cambia estado a "completado"

### Requirement: TimerManager SHOULD auto-advance after delay

El timer PUEDE avanzar automáticamente al siguiente participante después de delay.

#### Scenario: Auto-advance

- GIVEN timer completado y delay configurado (2s)
- WHEN delay transcurre
- THEN dispara evento para siguiente participante

---

## Domain: tablero

### Requirement: TableroManager MUST display tasks per developer

El tablero DEBE mostrar tareas agrupadas por desarrollador.

#### Scenario: Mostrar tareas por dev

- GIVEN objeto {devId: ["tarea1", "tarea2"]}
- WHEN usuario abre tablero
- THEN muestra sección por cada devId
- AND muestra sus tareas en cards

### Requirement: TableroManager SHOULD allow inline task editing

El tablero DEBE permitir edición inline de tareas.

#### Scenario: Agregar tarea

- GIVEN usuario en sección de dev
- WHEN hace click en "+"
- THEN agrega input inline para nueva tarea
- AND guarda en objeto al confirmar

#### Scenario: Eliminar tarea

- GIVEN tarea existente
- WHEN usuario hace click en "x"
- THEN elimina tarea del array
- AND actualiza UI

### Requirement: TableroManager MAY collapse dev sections

El tablero PUEDE permitir colapsar secciones de developers.

#### Scenario: Collapse section

- GIVEN sección de dev expandida
- WHEN usuario hace click en toggle
- THEN colapsa/expande sección
- AND guarda estado en UI

---

## Domain: persistencia

### Requirement: StorageManager MUST save state automatically

El storage DEBE guardar estado automáticamente ante cambios.

#### Scenario: Persistencia automática

- GIVEN usuario modifica participantes/tareas/timer
- WHEN cambio ocurre
- THEN guarda inmediatamente en LocalStorage
- AND también en evento beforeunload

### Requirement: StorageManager MUST handle quota errors gracefully

El storage DEBE manejar errores de cuota sin perder datos en memoria.

#### Scenario: LocalStorage lleno

- GIVEN LocalStorage alcanza quota
- WHEN se intenta guardar
- THEN captura error con try/catch
- AND muestra warning al usuario
- AND mantiene datos en memoria

### Requirement: StorageManager SHALL version state object

El storage DEBE versionar el objeto de estado para migraciones.

#### Scenario: Version mismatch

- GIVEN objeto guardado con version "1.0"
- WHEN app actual es "2.0"
- THEN migra datos al formato nuevo
- OR usa defaults si migración no es posible

---

## Domain: ui

### Requirement: UI MUST be responsive at 2 breakpoints

La UI DEBE ser responsive en mobile y desktop.

#### Scenario: Mobile layout

- GIVEN viewport < 640px
- WHEN app carga
- THEN muestra layout single-column
- AND elementos apilados verticalmente

#### Scenario: Desktop layout

- GIVEN viewport >= 640px
- WHEN app carga
- THEN usa layout grid/flexbox multi-column

### Requirement: UI SHALL have ARIA labels for accessibility

La UI DEBE tener labels ARIA para accesibilidad.

#### Scenario: Elementos accesibles

- GIVEN botón de ruleta
- WHEN reader de pantalla focus
- THEN lee label "Iniciar ruleta"
- AND describe estado actual

### Requirement: UI MAY show loading states

La UI PUEDE mostrar estados de carga durante operaciones async.

#### Scenario: Importando CSV grande

- GIVEN archivo CSV con 100+ participantes
- WHEN importando
- THEN muestra spinner/progress indicator
