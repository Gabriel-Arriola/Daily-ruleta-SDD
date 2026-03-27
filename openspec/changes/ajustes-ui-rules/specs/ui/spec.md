# Delta for UI Domain

## MODIFIED Requirements

### Requirement: Banner compacto

(Previously: Banner full-height con título y descripción)

La interfaz DEBE mostrar un banner con altura reducida, ocupando máximo 80px de altura vertical.

#### Scenario: Banner en desktop

- GIVEN viewport >= 640px
- WHEN app carga
- THEN banner ocupa máximo 80px altura
- AND contenido centrado verticalmente

#### Scenario: Banner en mobile

- GIVEN viewport < 640px
- WHEN app carga
- THEN banner ocupa máximo 60px altura
- AND tipografía reducida proporcionalmente

---

## ADDED Requirements

### Requirement: Ruleta dinámica con N porciones

La ruleta DEBE generar SVG con exactamente N porciones circulares iguales, donde N es igual a la cantidad de participantes no utilizados en la ronda actual.

#### Scenario: Ruleta con 5 participantes activos

- GIVEN 5 participantes importados, ninguno usado aún
- WHEN ruleta se renderiza
- THEN genera SVG con 5 porciones de 72° cada una
- AND cada porción tiene color distintivo del palette

#### Scenario: Ruleta con 3 participantes activos

- GIVEN 5 participantes importados, 2 ya participaron
- WHEN ruleta se renderiza
- THEN genera SVG con 3 porciones de 120° cada una
- AND las porciones representan solo participantes no usados

#### Scenario: Ruleta con 1 participante

- GIVEN 1 participante no usado
- WHEN ruleta se renderiza
- THEN genera SVG circular completo
- AND muestra texto del participante

### Requirement: Nombres tachados tras sorteo

El sistema DEBE aplicar estilo tachado al nombre del participante seleccionado inmediatamente después de cada sorteo.

#### Scenario: Nombre tachado post-sorteo

- GIVEN participante "Juan" seleccionado en ruleta
- WHEN ruleta para en "Juan"
- THEN elemento li con "Juan" recibe clase CSS `usado`
- AND muestra texto tachado con opacidad reducida (0.5)

#### Scenario: Nombre persiste hasta reset

- GIVEN nombre "Juan" tachado tras sorteo
- WHEN usuario no presiona reset
- THEN nombre permanece tachado indefinidamente
- AND Juan no puede ser seleccionado nuevamente

#### Scenario: Reset limpia estilos tachados

- GIVEN nombres "Juan" y "María" tachados
- WHEN usuario presiona botón reset
- THEN todos los nombres recuperan estilo normal
- AND lista de usados se reinicia

### Requirement: Fin de ronda: confetti y reset

Cuando todos los participantes han participado, el sistema DEBE deshabilitar el botón "sortear", habilitar únicamente el botón "reset", y lanzar animación de confetti.

#### Scenario: Ronda completa con confetti

- GIVEN último participante acaba de ser sorteado
- WHEN nombre es marcado como usado
- THEN deshabilita botón "sortear" (atributo disabled)
- AND habilita botón "reset"
- AND lanza canvas-confetti con configuración estándar

#### Scenario: Sin interacción post-ronda completa

- GIVEN ronda completa (todos usados)
- WHEN usuario intenta hacer click en "sortear"
- THEN no ocurre ninguna acción
- AND tooltip indica "Ronda completa"

### Requirement: Unificación de botones (eliminar "siguiente")

El sistema DEBE remover el botón "siguiente" y mantener únicamente el botón "sortear" que actuará como único disparador del flujo.

#### Scenario: Un solo botón visible

- GIVEN app cargada con participantes
- WHEN UI renderiza controles
- THEN muestra únicamente un botón principal
- AND su label es "Siguiente"

#### Scenario: Click en botón unificado

- GIVEN botón "Siguiente" visible
- WHEN usuario hace click
- THEN ejecuta lógica de ruleta
- AND comportamiento es idéntico al anterior "sortear"

### Requirement: Notificación de tiempo agotado configurable

El sistema DEBE mostrar una notificación visual cuando el timer llega a cero, permaneciendo visible por una duración configurable en segundos.

#### Scenario: Notificación con duración por defecto

- GIVEN tiempo configurado en 5 segundos (default)
- WHEN timer llega a 0
- THEN muestra toast con mensaje "¡Tiempo agotado!"
- AND permanece visible exactamente 5 segundos
- AND se auto-oculta tras el timeout

#### Scenario: Notificación con duración personalizada

- GIVEN input de configuración en panel de settings
- WHEN usuario ingresa valor "10"
- AND timer llega a 0
- THEN notificación permanece visible 10 segundos

#### Scenario: Input de configuración visible

- GIVEN panel de configuración accesible
- WHEN usuario abre settings
- THEN muestra input numérico "Duración notificación (s)"
- AND valor default es 5
- AND rango válido es 1-30 segundos

#### Scenario: Notificación no bloquea interacción

- GIVEN notificación visible
- WHEN usuario hace click en cualquier parte
- THEN notificación NO se cierra prematuramente
- AND solo timer la cierra automáticamente

---

## REMOVED Requirements

### Requirement: Botón "siguiente" separado

(Reason: Unificado con botón "sortear" - ver requisito de unificación)

El sistema NO DEBE mantener un botón dedicado para "siguiente" separado del flujo principal de ruleta.

#### Scenario: Botón no existe

- GIVEN app cargada
- WHEN DOM inspeccionado
- THEN NO existe elemento con id="btn-siguiente"
- AND NO existe elemento con clase=".btn-siguiente"

---

## Edge Cases

### Requirement: Ruleta con 0 participantes

- GIVEN array de participantes vacío
- WHEN app intenta renderizar ruleta
- THEN muestra mensaje "Agrega participantes para iniciar"
- AND NO lanza animación de ruleta

### Requirement: Ruleta con 2 participantes

- GIVEN exactamente 2 participantes
- WHEN ruleta renderiza
- THEN genera 2 porciones de 180° cada una
- AND comportamiento de selección funciona normalmente
