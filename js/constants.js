/**
 * Constantes y Tipos Compartidos - Ruleta Daily Web
 * 
 * Define interfaces y eventos para toda la aplicación
 */

// ============================================
// APP EVENTS - Pub/Sub events
// ============================================
const APP_EVENTS = {
  // CSV Import
  CSV_IMPORTED: 'csv:imported',
  CSV_ERROR: 'csv:error',
  
  // Participante
  PARTICIPANT_REMOVED: 'participante:removed',
  
  // Tablero Export
  TABLERO_EXPORT_SUCCESS: 'tablero:export:success',
  TABLERO_EXPORT_ERROR: 'tablero:export:error',
  
  // Tablero Import
  TABLERO_IMPORT_SUCCESS: 'tablero:import:success',
  TABLERO_IMPORT_ERROR: 'tablero:import:error',
  TABLERO_IMPORT_PARTS_SKIPPED: 'tablero:import:parts-skipped',
  
  // Ronda
  RONDA_INICIAR: 'ronda:iniciar',
  RONDA_SIGUIENTE: 'ronda:siguiente',
  RONDA_RESHUFFLE: 'ronda:reshuffle',
  RONDA_COMPLETE: 'ronda:complete',
  
  // Timer
  TIMER_START: 'timer:start',
  TIMER_TICK: 'timer:tick',
  TIMER_TIMEOUT: 'timer:timeout',
  TIMER_ADVANCE: 'timer:advance',
  TIMER_STOP: 'timer:stop',
  
  // Tablero
  TABLERO_UPDATE: 'tablero:update',
  TABLERO_TASK_ADD: 'tablero:task:add',
  TABLERO_TASK_DELETE: 'tablero:task:delete',
  TABLERO_TASK_TOGGLE: 'tablero:task:toggle',
  
  // Storage
  STORAGE_SAVE: 'storage:save',
  STORAGE_LOAD: 'storage:load',
  STORAGE_ERROR: 'storage:error',
  STORAGE_QUOTA_ERROR: 'storage:quota-error'
};

// ============================================
// APP STATE INTERFACE
// ============================================
/**
 * @typedef {Object} AppState
 * @property {number} version - Versión del schema (1)
 * @property {Participante[]} participantes - Lista de participantes
 * @property {number} rondaActual - Número de ronda actual
 * @property {string[]} historial - IDs de participantes ya sorteados
 * @property {Object.<string, Tarea[]>} tablero - Tareas por developer
 * @property {Configuracion} configuracion - Configuración de la app
 */

// ============================================
// PARTICIPANTE INTERFACE
// ============================================
/**
 * @typedef {Object} Participante
 * @property {string} id - ID único del participante
 * @property {string} nombre - Nombre del participante
 * @property {string} [emoji] - Emoji opcional para display
 */

// ============================================
// TAREA INTERFACE
// ============================================
/**
 * @typedef {Object} Tarea
 * @property {string} id - ID único de la tarea
 * @property {string} texto - Descripción de la tarea
 * @property {boolean} completada - Estado de completitud
 */

// ============================================
// CONFIGURACION INTERFACE
// ============================================
/**
 * @typedef {Object} Configuracion
 * @property {number} duracionTurno - Duración del turno en segundos (default: 120)
 * @property {number} tiempoExtra - Tiempo extra en segundos (default: 30)
 * @property {boolean} autoAdvance - Auto-advance al siguiente participante
 */

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Generar ID único
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

/**
 * Crear Participante desde nombre
 */
function createParticipante(nombre, emoji = null) {
  return {
    id: generateId(),
    nombre: nombre.trim(),
    emoji
  };
}

/**
 * Crear Tarea desde texto
 */
function createTarea(texto) {
  return {
    id: generateId(),
    texto: texto.trim(),
    completada: false
  };
}

/**
 * Normalizar nombre para comparación (trim + lowercase)
 */
function normalizeNombre(nombre) {
  return nombre.trim().toLowerCase();
}

/**
 * Verificar si nombre ya existe en lista de participantes
 * @param {string} nombre - Nombre a verificar
 * @param {Participante[]} participantes - Lista de participantes
 * @returns {boolean}
 */
function isNombreDuplicado(nombre, participantes) {
  const normalized = normalizeNombre(nombre);
  return participantes.some(p => normalizeNombre(p.nombre) === normalized);
}

// Export para uso global
window.APP_EVENTS = APP_EVENTS;
window.generateId = generateId;
window.createParticipante = createParticipante;
window.createTarea = createTarea;
window.normalizeNombre = normalizeNombre;
window.isNombreDuplicado = isNombreDuplicado;