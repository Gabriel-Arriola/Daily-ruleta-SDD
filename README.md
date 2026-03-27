# Ruleta Daily - Gestor de Daily Standup

[![Vanilla JS](https://img.shields.io/badge/Vanilla%20JS-ES6%2B-yellow)](https://developer.mozilla.org/es/docs/Web/JavaScript)
[![LocalStorage](https://img.shields.io/badge/Persistencia-LocalStorage-blue)](https://developer.mozilla.org/es/docs/Web/API/Window/localStorage)
[![Sin Build](https://img.shields.io/badge/Sin%20Build-Step-success)](https://nodejs.org/)

**Ruleta Daily** es una aplicación web para gestionar daily standups de equipos de desarrollo. Selecciona participantes aleatoriamente, gestiona un temporizador con tiempo configurable, y permite mantener un tablero de tareas por desarrollador.

## Características

- **Selección aleatoria**: Algoritmo Fisher-Yates shuffle para elegir participantes sin repetición
- **Temporizador configurable**: Duración customizable (1, 2, 3 o 5 minutos) con corrección de drift
- **Tablero de tareas**: Seguimiento de tareas por participante
- **Importación CSV**: Importa participantes desde archivos CSV (detección automática de delimitadores)
- **Exportación/Importación de tareas**: Comparte el tablero entre equipos
- **Persistencia**: Todos los datos se guardan automáticamente en LocalStorage
- **Diseño responsivo**: Funciona en desktop y móvil
- **Accesibilidad**: Soporte completo para lectores de pantalla (ARIA)

## Uso

### Participantes

1. **Importar desde CSV**: Haz clic en "Importar CSV" y selecciona un archivo con la lista de participantes
2. **Agregar manualmente**: Escribe un nombre en el input y presiona Enter o haz clic en el botón "+"
3. **Eliminar**: Haz clic en la X junto al nombre de un participante

### Ruleta

1. Agrega participantes (o importa un CSV)
2. Haz clic en **"Siguiente"** para sortear el próximo participante
3. El historial muestra quién ya participó en la ronda actual
4. Cuando todos participaron, la ruleta hace auto-reshuffle
5. **"Reset"** limpia el historial y reinicia la ronda

### Timer

1. Selecciona la duración del turno desde el dropdown o en Configuración
2. Haz clic en **"Iniciar"** para comenzar la cuenta regresiva
3. Cuando llega a cero, suena un beep y (opcionalmente) avanza al siguiente participante automáticamente

### Tablero de Tareas

1. Cada participante tiene su propia columna de tareas
2. Agrega tareas escribiendo y presionando Enter
3. Marca tareas como completadas haciendo clic
4. **Exportar**: Descarga el tablero como CSV
5. **Importar**: Carga un CSV previamente exportado

## Formatos CSV

### Participantes

El CSV debe contener **una columna con los nombres** de los participantes. Puede usar punto y coma (`;`) o coma (`,`) como delimitador.

```csv
Hualiang;
Alex:;
Yacson;
Jorge;
```

**Nota**: El delimitador se detecta automáticamente. También puedes usar un formato con encabezado:

```csv
nombre
Hualiang
Alex
Jorge
```

### Tablero de Tareas

El CSV exportado usa el siguiente formato:

```csv
nombre,texto,completada
"Hualiang","Implementar login",""
"Alex:","Review PR #42","x"
```

- `nombre`: Nombre del participante
- `texto`: Descripción de la tarea
- `completada`: `x` si está completada, vacío si no

## Atajos de Teclado y UX

| Acción | Atajo / Detalle |
|--------|-----------------|
| Agregar participante | Enter en el input de nombre |
| Agregar tarea | Enter en el input de tarea |
| Iniciar timer | Botón ▶ Iniciar |
| Pausar timer | Botón ⏸ Pausar |
| Reset timer | Botón ⏹ Reset |

### Funcionalidades adicionales

- **Corrección de drift**: Si el tab estuvo en segundo plano, el timer se ajusta automáticamente
- **Beep al timeout**: Sonido cuando el tiempo se agota
- **Auto-advance**: Configurable para avanzar automáticamente al siguiente participante cuando el timer termina
- **Tiempo extra**: Configurable (default 30s) para transición entre participantes

## Notas Técnicas

### Arquitectura

- **Vanilla JS** (ES6+) — Sin frameworks, sin build step
- **Patrón de módulos**: Clases especializadas coordinadas por un Event Bus (`APP_EVENTS`)
- **LocalStorage**: Persistencia con versionado de estado y manejo de errores

```
js/
├── app.js              # Coordinador principal y Event Bus
├── constants.js        # Eventos, tipos, helpers
├── storage.js         # Gestor de LocalStorage con versionado
├── csv-import.js       # Importador CSV con auto-detección
├── ruleta.js          # Selector aleatorio (Fisher-Yates)
├── timer.js           # Temporizador con drift correction
├── tablero.js         # Gestor de tareas
├── tablero-csv-export.js
└── tablero-csv-import.js
```

### Persistencia

El estado se guarda automáticamente en cada cambio y antes de cerrar la página. Incluye:
- Participantes
- Historial de rondas
- Tablero de tareas
- Configuración

### Dependencias externas

- [canvas-confetti](https://www.npmjs.com/package/canvas-confetti) (CDN): Efecto visual al sortear

## Navegadores Soportados

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

Todos los navegadores modernos con soporte para ES6 y LocalStorage.

## Contribuir

1. Haz un fork del repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-feature`)
3. Haz commit de tus cambios (`git commit -m 'Agrega nueva feature'`)
4. Push a la rama (`git push origin feature/nueva-feature`)
5. Abre un Pull Request

## Licencia

MIT License — Puedes usar este proyecto libremente en tus equipos.
