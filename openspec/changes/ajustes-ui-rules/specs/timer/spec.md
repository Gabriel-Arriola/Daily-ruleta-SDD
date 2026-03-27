# Delta for Timer Domain

## ADDED Requirements

### Requirement: Notificación de tiempo agotado visible configurable

El timer DEBE mostrar una notificación visual cuando llega a cero, permaneciendo visible por una duración configurable.

#### Scenario: Notificación con duración por defecto

- GIVEN duración de notificación configurada en 5 segundos (default)
- WHEN timer llega a 0
- THEN muestra notificación "¡Tiempo agotado!"
- AND permanece visible exactamente 5 segundos
- AND se auto-oculta mediante setTimeout

#### Scenario: Duración personalizada

- GIVEN usuario configuró duración de 10 segundos
- WHEN timer llega a 0
- THEN notificación permanece visible 10 segundos

#### Scenario: Configuración en panel de settings

- GIVEN panel de settings accesible
- WHEN usuario abre settings
- THEN muestra input numérico "Duración notificación (s)"
- AND valor default es 5
- AND rango válido es 1-30 segundos

### Requirement: Notificación no bloquea UI

La notificación DEBE ser no-intrusiva y NO bloquear la interacción del usuario con la aplicación.

#### Scenario: Interacción durante notificación

- GIVEN notificación visible
- WHEN usuario hace click en cualquier elemento
- THEN la acción se ejecuta normalmente
- AND notificación permanece visible hasta timeout

#### Scenario: Notificación tiene posición fija

- GIVEN notificación visible
- WHEN usuario hace scroll
- THEN notificación permanece visible en posición fija
- AND no se mueve con el scroll

---

## Edge Cases

### Requirement: Timer a 0 múltiples veces

- GIVEN notificación visible por 5 segundos
- WHEN timer llega a 0 nuevamente
- THEN previous timeout se cancela
- AND nueva notificación se muestra
- AND nuevo timeout de 5s comienza

### Requirement: Duración inválida

- GIVEN usuario ingresa valor "0" o negativo
- WHEN intenta guardar configuración
- THEN muestra error de validación
- AND usa último valor válido

### Requirement: Duración fuera de rango

- GIVEN usuario ingresa valor "60"
- WHEN intenta guardar configuración
- THEN muestra error "Valor debe estar entre 1-30"
- AND usa último valor válido
