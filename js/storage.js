/**
 * StorageManager - Manejo de persistencia en LocalStorage
 * 
 * Responsabilidades:
 * - load/save JSON con versionado
 * - try/catch para manejar corruption
 * - handle quota errors gracefully
 * - Guardado automático (inmediato + beforeunload)
 */

class StorageManager {
  static STORAGE_KEY = 'ruleta-daily-state';
  static CURRENT_VERSION = 1;

  constructor() {
    this._state = this._getDefaultState();
    this._listeners = [];
    
    // Auto-save en beforeunload
    window.addEventListener('beforeunload', () => {
      this.save();
    });
  }

  /**
   * Estado por defecto
   */
  _getDefaultState() {
    return {
      version: StorageManager.CURRENT_VERSION,
      participantes: [],
      rondaActual: 0,
      historial: [],
      tablero: {},
      configuracion: {
        duracionTurno: 120,   // 2 minutos
        tiempoExtra: 30,      // 30 segundos extra
        autoAdvance: false,
        notificacionDuracion: 5
      }
    };
  }

  /**
   * Cargar estado desde LocalStorage
   */
  load() {
    try {
      const raw = localStorage.getItem(StorageManager.STORAGE_KEY);
      
      if (!raw) {
        console.log('[Storage] No hay datos guardados, usando defaults');
        return this._getDefaultState();
      }

      const state = JSON.parse(raw);

      // Version check y migración
      if (state.version !== StorageManager.CURRENT_VERSION) {
        console.log(`[Storage] Version ${state.version} -> ${StorageManager.CURRENT_VERSION}, migrando...`);
        return this._migrate(state);
      }

      this._state = state;
      console.log('[Storage] Estado cargado correctamente');
      return this._state;

    } catch (error) {
      console.error('[Storage] Error al cargar:', error.message);
      console.warn('[Storage] Usando estado por defecto (datos corruptos ignorados)');
      return this._getDefaultState();
    }
  }

  /**
   * Guardar estado en LocalStorage
   */
  save() {
    try {
      const raw = JSON.stringify(this._state);
      localStorage.setItem(StorageManager.STORAGE_KEY, raw);
      console.log('[Storage] Estado guardado');
      this._notifyListeners('save');
      return true;
    } catch (error) {
      if (this._isQuotaError(error)) {
        console.error('[Storage] Error de cuota:', error.message);
        console.warn('[Storage] LocalStorage lleno. Datos mantenidos en memoria.');
        this._notifyListeners('quota-error');
        return false;
      }
      console.error('[Storage] Error al guardar:', error.message);
      return false;
    }
  }

  /**
   * Guardado automático (llamado por cambios de estado)
   */
  autoSave() {
    this.save();
  }

  /**
   * Obtener estado actual
   */
  getState() {
    return this._state;
  }

  /**
   * Actualizar estado parcialmente
   */
  updateState(partialState) {
    this._state = { ...this._state, ...partialState };
    this.autoSave();
  }

  /**
   * Actualizar participantes
   */
  setParticipantes(participantes) {
    this._state.participantes = participantes;
    this._state.historial = []; // Reset historial cuando cambian participantes
    this._state.rondaActual = 0;
    this.autoSave();
  }

  /**
   * Actualizar ronda actual
   */
  setRondaActual(ronda) {
    this._state.rondaActual = ronda;
    this.autoSave();
  }

  /**
   * Agregar al historial (participante ya sorteado)
   */
  addToHistorial(participanteId) {
    if (!this._state.historial.includes(participanteId)) {
      this._state.historial.push(participanteId);
      this.autoSave();
    }
  }

  /**
   * Limpiar historial (reshuffle)
   */
  clearHistorial() {
    this._state.historial = [];
    this.autoSave();
  }

  /**
   * Actualizar tablero
   */
  setTablero(tablero) {
    this._state.tablero = tablero;
    this.autoSave();
  }

  /**
   * Actualizar tarea en tablero
   */
  setTarea(devId, tarea) {
    if (!this._state.tablero[devId]) {
      this._state.tablero[devId] = [];
    }
    
    const tareas = this._state.tablero[devId];
    const index = tareas.findIndex(t => t.id === tarea.id);
    
    if (index >= 0) {
      tareas[index] = tarea;
    } else {
      tareas.push(tarea);
    }
    
    this.autoSave();
  }

  /**
   * Eliminar tarea del tablero
   */
  deleteTarea(devId, tareaId) {
    if (this._state.tablero[devId]) {
      this._state.tablero[devId] = this._state.tablero[devId].filter(t => t.id !== tareaId);
      this.autoSave();
    }
  }

  /**
   * Actualizar configuración
   */
  setConfig(config) {
    this._state.configuracion = { ...this._state.configuracion, ...config };
    this.autoSave();
  }

  /**
   * Migrar estado de versión anterior
   */
  _migrate(oldState) {
    // Migration de v1 -> v2 (si fuera necesario)
    // Por ahora solo usamos defaults para versiones muy antiguas
    if (oldState.version < 1) {
      console.log('[Storage] Versión muy antigua, usando defaults');
      return this._getDefaultState();
    }
    
    // Migration simple: merge con defaults
    const newState = this._getDefaultState();
    newState.participantes = oldState.participantes || [];
    newState.rondaActual = oldState.rondaActual || 0;
    newState.historial = oldState.historial || [];
    newState.tablero = oldState.tablero || {};
    
    return newState;
  }

  /**
   * Verificar si es error de cuota
   */
  _isQuotaError(error) {
    return (
      error.name === 'QuotaExceededError' ||
      error.code === 22 ||
      (error.message && error.message.includes('quota'))
    );
  }

  /**
   * Registrar listener para eventos de storage
   */
  on(event, callback) {
    this._listeners.push({ event, callback });
  }

  /**
   * Notificar a listeners
   */
  _notifyListeners(event) {
    this._listeners.forEach(({ event: e, callback }) => {
      if (e === event || e === '*') {
        callback(event, this._state);
      }
    });
  }

  /**
   * Reset completo: limpia localStorage y vuelve al estado por defecto
   */
  resetAll() {
    try {
      localStorage.removeItem(StorageManager.STORAGE_KEY);
      this._state = this._getDefaultState();
      console.log('[Storage] Estado reseteado completamente');
      this._notifyListeners('reset');
      return true;
    } catch (error) {
      console.error('[Storage] Error al resetear:', error.message);
      return false;
    }
  }
}

// Export para uso global
window.StorageManager = StorageManager;