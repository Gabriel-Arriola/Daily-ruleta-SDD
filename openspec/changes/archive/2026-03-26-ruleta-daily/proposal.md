# Proposal: Ruleta Daily Web

## Intent

Crear una aplicación web de daily standup que gestione participantes, realice sorteos justos con la ruleta visual, temporice las exposiciones y organice tareas por desarrollador, todo con persistencia local.

## Scope

### In Scope
- Importación CSV de participantes con parser handmade
- Ruleta visual con shuffle y sin repetición
- Timer regresivo configurable con Web Audio beep y auto-avance
- Tablero de tareas por dev (objeto {devId: [tareas]})
- Persistencia LocalStorage con objeto JSON versionado
- UI responsive (2 breakpoints) y accesible (ARIA)

### Out of Scope
- Autenticación / usuarios múltiples
- Sincronización cloud
- Exportación de datos
- Tests automatizados (MVP)

## Approach

Basado en las 6 exploraciones completadas:
- **CSV**: Parser intermedio ~40 líneas, auto-detectar delimitador, trim, ignore empty, buscar header "nombre"
- **Ruleta**: CSS Transitions + JS (clase RondaManager), shuffle cuando todos participaron, edge cases 1-2 participantes
- **Timer**: setTimeout + Date.now() (anchor-to-wall-clock), Web Audio API beep, delay 2-3s auto-avance
- **Tablero**: Objeto {devId: [tareas]}, inputs inline, card colapsable, CSS Grid auto-fill/minmax
- **Persistencia**: Objeto único JSON versionado, guardado inmediato + beforeunload, try/catch con defaults
- **UI**: CSS Grid + Flexbox, 2 breakpoints (mobile <640px), variables CSS, ARIA labels

**Arquitectura**: Single HTML + JS modular (clases por módulo) + CSS mínimo.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `index.html` | New | Estructura principal, 6 secciones |
| `css/styles.css` | New | Grid/Flexbox, breakpoints, variables CSS |
| `js/app.js` | New | Punto de entrada, inicialización |
| `js/csv-import.js` | New | Parser CSV, clase CSVImporter |
| `js/ruleta.js` | New | RondaManager, animación ruleta |
| `js/timer.js` | New | TimerManager, Web Audio beep |
| `js/tablero.js` | New | TableroManager, gestión tareas |
| `js/storage.js` | New | StorageManager, persistencia |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| LocalStorage lleno/quota | Low | try/catch con defaults, warn user |
| Edge cases ruleta (1-2 participantes) | Medium | Sin animación, mostrar nombre directo |
| Timer drift en background tabs | Low | Date.now() anchor corrige drift |
| CSV encoding/charset | Medium | Detectar delimitador, fallback UTF-8 |

## Rollback Plan

- Eliminar archivos creados
- Si hay datos corruptos en LocalStorage, limpiar con: `localStorage.clear()`
- No hay cambios en sistema de archivos existentes (greenfield)

## Dependencies

- Ninguna dependencia externa (vanilla JS)
- Navegadores modernos con Web Audio API y LocalStorage

## Success Criteria

- [ ] CSV con 10+ participantes se importa sin errores
- [ ] Ruleta muestra todos los participantes sin repetición hasta reshuffle
- [ ] Timer cuenta hacia abajo y hace beep al llegar a 0
- [ ] Timer auto-avanza al siguiente participante tras delay
- [ ] Tablero muestra tareas por cada dev
- [ ] Datos persisten tras refresh del navegador
- [ ] UI funcional en mobile (<640px) y desktop
- [ ] Sin errores en consola
