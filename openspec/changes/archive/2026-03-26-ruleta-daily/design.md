# Design: Ruleta Daily Web

## Technical Approach

Aplicación web Vanilla JS con arquitectura modular basada en clases. Cada módulo encapsula una responsabilidad específica (CSV, Ruleta, Timer, Tablero, Storage) y se comunica mediante un patrón pub/sub para desacoplamiento. El estado global se gestiona en una clase central `App` que coordina los módulos.

## Architecture Decisions

### Decision: Estructura de módulos JS

**Choice**: Clases ES6 por archivo, export default por módulo
**Alternatives considered**: 
- Single file con IIFEs (rechazado: no escalable, hard to test)
- ES Modules con imports/exports (rechazado: requiere server local para CORS)
- Object literals namespace (rechazado: menos flexible para testing)

**Rationale**: Clases permiten herencia si se necesita, son familiares para cualquier dev, y funcionan en browser sin build step.

### Decision: Estado global y comunicación entre módulos

**Choice**: Pub/Sub centralizado en clase App + eventos DOM personalizados
**Alternatives considered**:
- Objeto singleton global (rechazado: tight coupling, hard to test)
- Custom Event API nativa (rechazado: limitado, no permite datos complejos)
- Mediator pattern con clase dedicada (rechazado: overkill para 5 módulos)

**Rationale**: App actúa como orchestrator y event bus. Los módulos no se conocen entre sí — publican eventos y App los routea. Ejemplo: `ruleta.on('participante-listo', (data) => timer.iniciar(data))`.

### Decision: Estructura del objeto JSON en LocalStorage

**Choice**: Objeto versionado con schema `v1: {version: 1, participantes: [], rondas: [], tablero: {}, configuracion: {}}`
**Alternatives considered**:
- Múltiples keys (rechazado: inconsistente, hard to migrate)
- Array de entradas (rechazado: no permite búsquedas)
- Blob binario (rechazado: debugging nightmare)

**Rationale**: El campo `version` permite migraciones futuras. Estructura plana permite acceso directo sin parsing complejo. Try/catch en load para manejar corruption.

### Decision: Timer precision y background tabs

**Choice**: `setInterval` con corrección via `Date.now()` anchor
**Alternatives considered**:
- `setTimeout` recursivo (rechazado: mismo problema de drift)
- Web Workers (rechazado: overkill para daily standup)
- `requestAnimationFrame` (rechazado: no corre en background tabs)

**Rationale**: El timer corre cada 100ms pero compara con timestamp anchor. Si el tab está en background, al volver se corrige el tiempo acumulado. Suficiente para standups de 2-5 min.

## Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                        App (Event Bus)                      │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│ CSVImporter   │    │ RondaManager  │    │ TableroManager│
│               │    │               │    │               │
│ on: import    │    │ on: iniciar   │    │ on: round-end │
│ emits:        │    │ emits:        │    │ emits:        │
│   - datos     │    │   - siguiente │    │   - tareas    │
└───────────────┘    └───────────────┘    └───────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
                              ▼
                    ┌───────────────────┐
                    │ StorageManager    │
                    │                    │
                    │ - save()           │
                    │ - load()           │
                    └───────────────────┘
                              │
                              ▼
                    LocalStorage (JSON)

┌───────────────┐
│ TimerManager  │
│               │
│ on: siguiente│
│ emits:       │
│   - timeout  │
│   - advance  │
└───────────────┘
```

**Flujo principal**:
1. **Init**: App → Storage.load() → populate UI
2. **CSV Import**: CSVImporter.parse() → App → Tablero.render() + Storage.save()
3. **Start Round**: App → RondaManager.siguiente() → Timer.iniciar() → Beep → App → RondaManager.siguiente()
4. **Tablero**: Usuario/edita → App → Storage.save()

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `index.html` | Create | Estructura HTML con 6 secciones: header, participantes, ruleta, timer, tablero, footer. IDs para hooks JS. |
| `css/styles.css` | Create | CSS Grid + Flexbox, 2 breakpoints, variables CSS, animations ruleta |
| `js/app.js` | Create | Clase App: inicialización, event bus, coordinación de módulos |
| `js/csv-import.js` | Create | Clase CSVImporter: parser CSV, normalize headers, emit eventos |
| `js/ruleta.js` | Create | Clase RondaManager: shuffle, siguiente(), historial, reshuffle |
| `js/timer.js` | Create | Clase TimerManager: countdown, beep Web Audio, auto-advance |
| `js/tablero.js` | Create | Clase TableroManager: CRUD tareas por dev, render grid |
| `js/storage.js` | Create | Clase StorageManager: load/save JSON, version, try/catch |

## Interfaces / Contracts

```javascript
// Storage schema
interface AppState {
  version: number;           // 1
  participantes: Participante[];
  rondaActual: number;
  historial: string[];       // ids de participantes ya sorteados
  tablero: Record<string, Tarea[]>;
  configuracion: {
    duracionTurno: number;  // segundos
    tiempoExtra: number;     // segundos
    autoAdvance: boolean;
  };
}

interface Participante {
  id: string;
  nombre: string;
  emoji?: string;
}

interface Tarea {
  id: string;
  texto: string;
  completada: boolean;
}

// Eventos App (pub/sub)
APP_EVENTS = {
  CSV_IMPORTED: 'csv:imported',
  RONDA_INICIAR: 'ronda:iniciar',
  RONDA_SIGUIENTE: 'ronda:siguiente',
  TIMER_TIMEOUT: 'timer:timeout',
  TIMER_ADVANCE: 'timer:advance',
  TABLERO_UPDATE: 'tablero:update',
  STORAGE_SAVE: 'storage:save',
  STORAGE_LOAD: 'storage:load'
};
```

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| Unit | CSVImporter.parse() | Tests unitarios: CSV válido, delimitadores, headers, empty rows |
| Unit | RondaManager.siguiente() | Tests: orden random, sin repetición hasta reshuffle, edge 1-2 participantes |
| Unit | TimerManager.start/stop | Tests: precisión ±100ms, beep called, state transitions |
| Unit | StorageManager.save/load | Tests: JSON válido, version mismatch, corrupt data |
| Integration | App coordina módulos | Manual: importar CSV → iniciar round → verificar timer → verificar storage |
| Manual | UI responsive | Browser dev tools: 2 breakpoints (<640px, desktop) |

**Herramientas**: QUnit o Vitest (sin build, via CDN o como ES modules locales). Dado el scope MVP, manual testing es aceptable.

## Migration / Rollout

No migration required. Es proyecto greenfield.

## Open Questions

- [ ] ¿Qué sucede cuando LocalStorage está lleno? ¿Warn + continue o abort?
- [ ] ¿El timer debe continuar si el usuario cambia de tab? (Decision: sí, con corrección de drift al volver)
- [ ] ¿Necesitamos exportar/importar el estado JSON manualmente? (MVP: no)
