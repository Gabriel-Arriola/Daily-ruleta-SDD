# Tasks: Ruleta Daily Web

## Phase 1: Foundation (Infrastructure)

- [x] 1.1 Crear `js/storage.js` - StorageManager con load/save JSON, versionado, try/catch, handle quota errors
- [x] 1.2 Definir tipos/constantes compartidos - APP_EVENTS, AppState interface, Participante, Tarea

## Phase 2: Core Modules (Implementación)

- [x] 2.1 Crear `js/csv-import.js` - CSVImporter.parse() con auto-detectar delimitador, trim, ignore empty, buscar header "nombre"
- [x] 2.2 Crear `js/ruleta.js` - RondaManager con shuffle, siguiente(), historial sin repetición, reshuffle automático
- [x] 2.3 Crear `js/timer.js` - TimerManager con countdown, Date.now() anchor para drift correction, Web Audio beep, auto-advance
- [x] 2.4 Crear `js/tablero.js` - TableroManager con CRUD tareas por dev, render grid, collapse sections

## Phase 3: Integration (UI y Coordinación)

- [x] 3.1 Crear `js/app.js` - App class como event bus, inicialización, coordinación pub/sub entre módulos
- [x] 3.2 Crear `index.html` - Estructura HTML con 6 secciones, IDs para hooks JS, ARIA labels
- [x] 3.3 Crear `css/styles.css` - CSS Grid + Flexbox, 2 breakpoints (<640px mobile), variables CSS, animations ruleta

## Phase 4: Testing (Verificación)

- [ ] 4.1 Verificar CSV - Importar CSV con 10+ participantes, verificar parseo correcto
- [ ] 4.2 Verificar Ruleta - Probar shuffle sin repetición, reshuffle cuando todos participaron, edge cases 1-2 participantes
- [ ] 4.3 Verificar Timer - Probar countdown, beep al llegar a cero, auto-advance, drift correction
- [ ] 4.4 Verificar Tablero - Agregar/eliminar tareas por dev, collapse sections
- [ ] 4.5 Verificar Persistencia - Refresh navegador, verificar datos persisten
- [ ] 4.6 Verificar UI Responsive - Probar breakpoints mobile/desktop, sin errores consola

## Phase 5: Polish y Bugs

- [x] 5.1 Conectar configuración de timer:
  - Agregar event listener al select de duración (#timer-duration)
  - Guardar selección en StorageManager
  - Actualizar TimerManager con nueva duración
  - Persistir configuración en LocalStorage

- [x] 5.2 Implementar validación de duplicados:
  - Verificar si nombre ya existe antes de agregar (manual o CSV)
  - Mostrar toast de warning para duplicados
  - Normalizar nombres (trim, lowercase) para comparación

- [x] 5.3 Corregir bugs de display:
  - Fix Math.floor() para segundos en timer display
  - Verificar/crear clase CSS .empty para contenedor de ruleta

- [x] 5.4 Implementar edición de nombres:
  - Doble-click en nombre para editar inline
  - Botón editar en cada item de participante

- [x] 5.5 Implementar mensaje de timeout visible:
  - Toast visible al llegar a 0 con nombre del participante
  - Reemplazar alert() por toast elegante

- [x] 5.6 Crear panel de configuración:
  - Modal o sección desplegable para configuración
  - Opciones: duración por defecto, auto-advance on/off
