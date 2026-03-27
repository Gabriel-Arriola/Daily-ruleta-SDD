/**
 * TableroManager - Gestión de tareas por desarrollador
 * 
 * Responsabilidades:
 * - CRUD de tareas por dev
 * - Render grid de tareas
 * - Collapse/expand secciones de devs
 * - Persistencia automática
 */

class TableroManager {
  /**
   * @param {StorageManager} storage - Instancia de StorageManager
   */
  constructor(storage) {
    this.storage = storage;
    this._tablero = {};
    this._collapsedSections = new Set();
    this._renderCallback = null;
  }

  /**
   * Inicializar tablero
   */
  init() {
    const state = this.storage.getState();
    this._tablero = state.tablero || {};
    
    // Subscribe to PARTICIPANT_REMOVED to clean up orphan tasks
    window.addEventListener(APP_EVENTS.PARTICIPANT_REMOVED, (e) => {
      this.eliminarDeveloper(e.detail.devId);
      this.render();
    });
    
    console.log('[TableroManager] Inicializado', this._tablero);
  }

  /**
   * Obtener todas las tareas
   * @returns {Object.<string, Tarea[]>}
   */
  getTablero() {
    return this._tablero;
  }

  /**
   * Establecer estado completo del tablero (para import CSV)
   * @param {Object.<string, Tarea[]>} data - Nuevo estado del tablero
   */
  setTablero(data) {
    this._tablero = data || {};
    this._save();
    console.log('[TableroManager] Tablero actualizado:', this._tablero);
    this._emit(APP_EVENTS.TABLERO_UPDATE, { tablero: this._tablero });
  }

  /**
   * Limpiar todas las tareas del tablero
   */
  limpiarTablero() {
    this._tablero = {};
    this._collapsedSections.clear();
    this._save();
    console.log('[TableroManager] Tablero limpiado');
    this._emit(APP_EVENTS.TABLERO_UPDATE, { tablero: this._tablero });
  }

  /**
   * Obtener tareas de un developer específico
   * @param {string} devId - ID del developer
   * @returns {Tarea[]}
   */
  getTareasByDev(devId) {
    return this._tablero[devId] || [];
  }

  /**
   * Agregar tarea a un developer
   * @param {string} devId - ID del developer
   * @param {string} texto - Texto de la tarea
   * @returns {Tarea} La tarea creada
   */
  agregarTarea(devId, texto) {
    if (!texto || texto.trim() === '') {
      console.warn('[TableroManager] Texto vacío, no se crea tarea');
      return null;
    }

    if (!this._tablero[devId]) {
      this._tablero[devId] = [];
    }

    const tarea = createTarea(texto.trim());
    this._tablero[devId].push(tarea);
    
    this._save();
    this._emit(APP_EVENTS.TABLERO_TASK_ADD, { devId, tarea });
    
    console.log(`[TableroManager] Tarea agregada a ${devId}:`, tarea.texto);
    return tarea;
  }

  /**
   * Actualizar tarea existente
   * @param {string} devId - ID del developer
   * @param {string} tareaId - ID de la tarea
   * @param {string} nuevoTexto - Nuevo texto
   */
  actualizarTarea(devId, tareaId, nuevoTexto) {
    const tareas = this._tablero[devId];
    if (!tareas) return;

    const tarea = tareas.find(t => t.id === tareaId);
    if (tarea) {
      tarea.texto = nuevoTexto.trim();
      this._save();
      this._emit(APP_EVENTS.TABLERO_UPDATE, { devId, tarea });
      console.log(`[TableroManager] Tarea actualizada:`, tarea.texto);
    }
  }

  /**
   * Eliminar tarea
   * @param {string} devId - ID del developer
   * @param {string} tareaId - ID de la tarea
   */
  eliminarTarea(devId, tareaId) {
    if (!this._tablero[devId]) return;

    const index = this._tablero[devId].findIndex(t => t.id === tareaId);
    if (index !== -1) {
      const tarea = this._tablero[devId].splice(index, 1)[0];
      this._save();
      this._emit(APP_EVENTS.TABLERO_TASK_DELETE, { devId, tareaId });
      console.log(`[TableroManager] Tarea eliminada:`, tarea.texto);
    }
  }

  /**
   * Toggle completada de tarea
   * @param {string} devId - ID del developer
   * @param {string} tareaId - ID de la tarea
   */
  toggleTarea(devId, tareaId) {
    const tareas = this._tablero[devId];
    if (!tareas) return;

    const tarea = tareas.find(t => t.id === tareaId);
    if (tarea) {
      tarea.completada = !tarea.completada;
      this._save();
      this._emit(APP_EVENTS.TABLERO_TASK_TOGGLE, { devId, tarea });
    }
  }

  /**
   * Agregar un nuevo developer al tablero
   * @param {string} devId - ID del developer
   * @param {string} nombre - Nombre del developer
   */
  agregarDeveloper(devId, nombre) {
    if (!this._tablero[devId]) {
      this._tablero[devId] = [];
      this._save();
      console.log(`[TableroManager] Developer agregado: ${nombre}`);
    }
  }

  /**
   * Eliminar todas las tareas de un developer
   * @param {string} devId - ID del developer
   */
  eliminarDeveloper(devId) {
    if (this._tablero[devId]) {
      delete this._tablero[devId];
      this._collapsedSections.delete(devId);
      this._save();
      console.log(`[TableroManager] Developer eliminado: ${devId}`);
    }
  }

  /**
   * Toggle collapse de sección
   * @param {string} devId - ID del developer
   */
  toggleCollapse(devId) {
    if (this._collapsedSections.has(devId)) {
      this._collapsedSections.delete(devId);
    } else {
      this._collapsedSections.add(devId);
    }
    console.log(`[TableroManager] Section ${devId} collapsed:`, this._collapsedSections.has(devId));
  }

  /**
   * Verificar si una sección está colapsada
   * @param {string} devId - ID del developer
   * @returns {boolean}
   */
  isCollapsed(devId) {
    return this._collapsedSections.has(devId);
  }

  /**
   * Obtener lista de developers
   * @returns {string[]}
   */
  getDevelopers() {
    return Object.keys(this._tablero);
  }

  /**
   * Guardar en storage
   */
  _save() {
    this.storage.setTablero(this._tablero);
  }

  /**
   * Emitir evento
   */
  _emit(event, data) {
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      window.dispatchEvent(new CustomEvent(event, { detail: data }));
    }
  }

  /**
   * Registrar callback para re-render
   * @param {Function} callback 
   */
  onRender(callback) {
    this._renderCallback = callback;
  }

  /**
   * Solicitar re-render
   */
  render() {
    if (this._renderCallback) {
      this._renderCallback(this._tablero, this._collapsedSections);
    }
  }
}

// Export para uso global
window.TableroManager = TableroManager;
