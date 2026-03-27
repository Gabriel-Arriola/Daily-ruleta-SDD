# Proposal: Ajustes UI y Reglas Ruleta Daily Web

## Intent

Mejorar UX de la ruleta visual: optimizar espacio (banner), alinear porciones de ruleta con participantes, marcar participantes usados, simplificar controles (unificar "siguiente" y "sortear"), manejar fin de ronda con reset y confetti, y agregar notificación de tiempo agotado configurable.

## Scope

### In Scope
1. Reducir altura del banner
2. Dibujar ruleta con N porciones = cantidad de participantes
3. Tachar visualmente nombres en lista tras sorteo
4. Al agotarse todos: deshabilitar botón "sortear", habilitar solo "reset", lanzar confetti
5. Eliminar botón "siguiente" (funcionalidad integrada en "sortear")
6. Notificación de tiempo agotado visible 5 segundos (duración configurable)

### Out of Scope
- Cambios en lógica de selección sin repetición (ya existe en RondaManager)
- Persistencia de configuración de tiempo de notificación
- Soporte a múltiples ruletas simultáneas

## Approach

| # | Cambio | Técnica |
|---|--------|---------|
| 1 | Banner más pequeño | Reducir padding/margin en CSS, ajustar tipografía |
| 2 | Ruleta dinámica | Generar porciones SVG en runtime según array de participantes |
| 3 | Nombre tachado | Aplicar clase CSS `text-decoration: line-through` al elemento li correspondiente |
| 4 | Fin de ronda | Deshabilitar botón "sortear" cuando array vacío, habilitar "reset", invocar librería canvas-confetti |
| 5 | Unificar botones | Remover botón "siguiente", renombrar "sortear" a "Siguiente" |
| 6 | Notificación tiempo agotado | Mostrar toast/alerta fija por 5s (configurable via input), usar setTimeout para auto-ocultar |

## Affected Areas

| Área | Impacto | Descripción |
|------|---------|-------------|
| `index.html` | Modificado | Ajustar estructura banner, remover botón "siguiente", agregar input configuración notificación |
| `styles.css` | Modificado | Reducir banner, clase tachado, estilos notificación |
| `app.js` | Modificado | Lógica ruleta dinámica, tachado nombres, fin de ronda, notificación tiempo agotado, unificación botones |
| `lib/canvas-confetti.min.js` | Nuevo | Librería para animación confetti (CDN o local) |

## Risks

| Riesgo | Probabilidad | Mitigación |
|--------|-------------|------------|
| Regresión en selección sin repetición | Baja | Tests existentes pasan; mantener RondaManager unchanged |
| Confetti performance en dispositivos móviles | Media | Usar canvas-confetti con opciones optimizadas, fallback a CSS animation |
| Notificación bloquea interacción | Baja | Posicionar toast no intrusivo, auto-ocultar |

## Rollback Plan

1. Revertir cambios en `index.html`, `styles.css`, `app.js` desde git
2. Remover `lib/canvas-confetti.min.js`
3. Restaurar botón "siguiente" en HTML
4. Verificar que ruleta vuelve a porciones fijas

## Dependencies

- canvas-confetti (CDN o npm)

## Success Criteria

- [ ] Banner reduce altura en al menos 30%
- [ ] Ruleta dibuja N porciones iguales = cantidad participantes
- [ ] Nombres tachados tras sorteo (persiste hasta reset)
- [ ] Al agotarse participantes: botón "sortear" deshabilitado, "reset" habilitado, confetti animado
- [ ] Botón "siguiente" eliminado, "sortear" renombrado a "Siguiente"
- [ ] Notificación de tiempo agotado visible 5s, configurable vía input