# Tasks: Ajustes UI y Reglas Ruleta

## Phase 1: CSS/UI (banner, botones)

- [x] 1.1 Reducir altura banner en `css/styles.css`: cambiar `height` a 80px (desktop), 60px (mobile <640px)
- [x] 1.2 Agregar clase `.banner` con `padding: 0.5rem`, tipografía proporcional
- [x] 1.3 Remover botón "siguiente" de `index.html` (elemento `#btn-siguiente`)
- [x] 1.4 Renombrar botón "sortear" a "Siguiente" en `index.html`
- [x] 1.5 Agregar input configuración en panel settings: `<input type="number" id="notif-duration" min="1" max="30" value="5">`
- [x] 1.6 Crear estilos notificación: `.toast-notification { position: fixed; ... }` en `css/styles.css`

## Phase 2: Lógica JS (ruleta dinámica, tachado, estado fin)

- [x] 2.1 Crear método `_generateRuletaSVG(participantes)` en `js/app.js` que genera SVG con N porciones
- [x] 2.2 Calcular ángulo dinámico: `360 / participantes.length` grados por porción
- [x] 2.3 Implementar paleta de colores fija (array de 8 colores) para porciones
- [x] 2.4 Modificar `_renderParticipantes()` para agregar clase `.usado` al li correspondiente
- [x] 2.5 Agregar estilos `.usado { text-decoration: line-through; opacity: 0.5; }` en CSS
- [x] 2.6 Crear método `isRondaCompleta()` en `js/ruleta.js` que retorna `participantes.length === 0`
- [x] 2.7 Al agotar: deshabilitar botón "Siguiente" (`disabled`), habilitar "Reset"
- [x] 2.8 Reset debe limpiar clase `.usado` de todos los li

## Phase 3: Timer (notificación configurable)

- [x] 3.1 Guardar valor de `notif-duration` en config (StorageManager)
- [x] 3.2 Crear elemento DOM `#toast-container` con mensaje "¡Tiempo agotado!"
- [x] 3.3 Implementar `_showToast(mensaje, duracion)` con `setTimeout` para auto-ocultar
- [x] 3.4 Cancelar timeout previo si timer llega a 0 múltiples veces
- [x] 3.5 Validar input: rango 1-30, error si valor inválido, mantener último válido
- [x] 3.6 Posicionar toast con `position: fixed; top: 20px; right: 20px;`

## Phase 4: Animaciones (confetti)

- [x] 4.1 Incluir canvas-confetti desde CDN jsdelivr en `index.html`
- [x] 4.2 Agregar `<script src="lib/canvas-confetti.min.js">` en `index.html` (usando CDN inline)
- [x] 4.3 Crear método `_triggerConfetti()` en `js/app.js`
- [x] 4.4 Llamar `_triggerConfetti()` en `_checkRondaCompleta()` cuando `isRondaCompleta()` es true
- [x] 4.5 Configurar confetti: `confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } })`

## Phase 5: Verificación

- [ ] 5.1 Verificar banner ocupa máximo 80px en desktop, 60px en mobile
- [ ] 5.2 Importar 5 participantes, verificar ruleta tiene 5 porciones
- [ ] 5.3 Sortear un nombre, verificar se tacha y persiste hasta reset
- [ ] 5.4 Sortear todos los nombres, verificar confetti + botón "Siguiente" deshabilitado
- [ ] 5.5 Click en reset, verificar nombres recuperan estilo normal y ruleta se reinicia
- [ ] 5.6 Configurar duración 10s, agotar timer, verificar notificación visible 10s
- [ ] 5.7 Verificar notificación no bloquea clicks en otros elementos
- [ ] 5.8 Probar input inválido (0, 50, -5), verificar validación y mensaje de error

(End of file - total 49 lines)
