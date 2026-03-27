# Design: Ajustes UI y Reglas Ruleta

## Technical Approach

Implementar mejoras de UX simplificando controles de ruleta, generando SVG dinámico según participantes activos, y agregando feedback visual (confetti) al completar ronda. Canvas-confetti para animación, SVG para ruleta dinámica.

## Architecture Decisions

### Decision: SVG para ruleta dinámica (vs CSS conic-gradient)

**Choice**: Generar SVG programáticamente en JS
**Alternatives considered**: CSS conic-gradient con colores fijos
**Rationale**: Permite labeling de cada porción con nombre de participante y cantidad dinámica de slices

### Decision: Confetti en canvas (vs CSS animations)

**Choice**: canvas-confetti library
**Alternatives considered**: CSS keyframes, anime.js
**Rationale**: API simple, optimizado para performance, fallback graceful

### Decision: Timeout notificación via setTimeout (vs CSS animation-delay)

**Choice**: setTimeout configurable + CSS fade
**Alternatives considered**: CSS animation-duration dinámico
**Rationale**: Más flexible para configurar duración sin regenerar CSS

## Data Flow

```
CSV Import / Add → StorageManager → App._participantes[]
                                    ↓
                            RondaManager.init()
                                    ↓
                            _updateRuletaDisplay() → generateSVG(participantesActivos)
                                                      ↓
                            _renderParticipantes() → addClass('usado')
                                                      ↓
                            isRondaCompleta() → disable Sortear, enable Reset, confetti
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `index.html` | Modify | Remover botón "siguiente", agregar input config notificación |
| `css/styles.css` | Modify | Banner compacto (80px/60px), clase `.usado` para tachado |
| `js/app.js` | Modify | SVG generation, tachado, confetti trigger, unificar flujo |
| `js/ruleta.js` | Modify | Agregar `isRondaCompleta()` check en flujo |
| `lib/canvas-confetti.min.js` | Create | CDN download local |

## Interfaces / Contracts

```javascript
// Configuración persistente (agregar a StorageManager)
config = {
  duracionTurno: 120,
  autoAdvance: false,
  tiempoExtra: 30,
  notificacionDuracion: 5  // NEW: segundos
}

// RondaManager: nuevo método
isRondaCompleta(): boolean

// App: nuevo método para generar SVG
_generateRuletaSVG(participantes: Participante[]): string
```

## Testing Strategy

| Layer | What | Approach |
|-------|------|----------|
| Unit | isRondaCompleta() | Jest mock StorageManager |
| Unit | SVG generation | Assert slice count = participantes.length |
| Unit | Tachar nombre | Assert elemento recibe clase .usado |
| Integration | Flujo completo | Playwright: sortear → verificar tachado |
| E2E | Fin de ronda | Playwright: sortear N veces → confetti |

## Migration / Rollout

No migration required. Feature flag innecesario para cambios puramente UI.

## Open Questions

- [ ] ¿Biblioteca confetti desde CDN o npm? Recomendación: CDN (jsdelivr)
- [ ] ¿Colores de porciones: paleta fija o generar de nombres? Recomendación: paleta fija rotativa
