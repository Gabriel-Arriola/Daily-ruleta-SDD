/**
 * RondaManager - Gestión de sorteos de participantes
 * 
 * Responsabilidades:
 * - Shuffle aleatorio de participantes
 * - siguiente() sin repetición
 * - Historial de participantes sorteados
 * - Reshuffle automático cuando todos participaron
 * - Manejar edge cases (1-2 participantes)
 */

class RondaManager {
  /**
   * @param {StorageManager} storage - Instancia de StorageManager
   */
  constructor(storage) {
    this.storage = storage;
    this._participantes = [];
    this._currentIndex = -1;
    this._shuffled = [];
  }

  /**
   * Inicializar con participantes
   * @param {Participante[]} participantes - Lista de participantes
   */
  init(participantes) {
    this._participantes = participantes || [];
    this._shuffled = [...this._participantes];
    this._shuffleArray(this._shuffled);
    this._currentIndex = -1;
    console.log(`[RondaManager] Inicializado con ${this._participantes.length} participantes`);
  }

  /**
   * Obtener siguiente participante
   * @returns {Participante|null} Siguiente participante o null si no hay
   */
  siguiente() {
    if (this._participantes.length === 0) {
      console.warn('[RondaManager] No hay participantes');
      return null;
    }

    // Edge case: 1 participante
    if (this._participantes.length === 1) {
      const participante = this._participantes[0];
      this.storage.addToHistorial(participante.id);
      return participante;
    }

    // Edge case: 2 participantes - mostrar directo sin animación
    if (this._participantes.length === 2) {
      // Obtener siguiente en el shuffle
      this._currentIndex++;
      
      if (this._currentIndex >= this._shuffled.length) {
        // Reshuffle
        this._reshuffle();
        this._currentIndex = 0;
      }

      const participante = this._shuffled[this._currentIndex];
      this.storage.addToHistorial(participante.id);
      return participante;
    }

    // Caso normal: participantes > 2
    // Buscar participante que NO esté en el historial
    const historial = this.storage.getState().historial || [];
    const disponibles = this._participantes.filter(p => !historial.includes(p.id));

    if (disponibles.length === 0) {
      // Todos participaron - reshuffle
      console.log('[RondaManager] Todos participaron, reshuffling...');
      this._reshuffle();
      this.storage.clearHistorial();
      
      // Obtener el primero del nuevo shuffle
      const nuevoParticipante = this._shuffled[0];
      this.storage.addToHistorial(nuevoParticipante.id);
      return nuevoParticipante;
    }

    // Seleccionar aleatorio de los disponibles
    const randomIndex = Math.floor(Math.random() * disponibles.length);
    const seleccionado = disponibles[randomIndex];
    
    this.storage.addToHistorial(seleccionado.id);
    
    return seleccionado;
  }

  /**
   * Reiniciar la ronda actual (clear historial)
   */
  reiniciarRonda() {
    this.storage.clearHistorial();
    this._shuffled = [...this._participantes];
    this._shuffleArray(this._shuffled);
    this._currentIndex = -1;
    console.log('[RondaManager] Ronda reiniciada');
  }

  /**
   * Obtener historial actual
   * @returns {string[]} Array de IDs de participantes ya sorteados
   */
  getHistorial() {
    return this.storage.getState().historial || [];
  }

  /**
   * Obtener participantes restantes (no sorteados)
   * @returns {Participante[]}
   */
  getParticipantesRestantes() {
    const historial = this.getHistorial();
    return this._participantes.filter(p => !historial.includes(p.id));
  }

  /**
   * Verificar si la ronda está completa
   * @returns {boolean}
   */
  isRondaCompleta() {
    return this.getParticipantesRestantes().length === 0;
  }

  /**
   * Shuffle usando Fisher-Yates
   */
  _shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  /**
   * Reshuffle automático
   */
  _reshuffle() {
    this._shuffled = [...this._participantes];
    this._shuffleArray(this._shuffled);
    this._currentIndex = -1;
    
    // Emitir evento de reshuffle
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      window.dispatchEvent(new CustomEvent(APP_EVENTS.RONDA_RESHUFFLE));
    }
  }

  /**
   * Obtener número de ronda actual
   */
  getRondaActual() {
    return this.storage.getState().rondaActual;
  }

  /**
   * Incrementar ronda
   */
  siguienteRonda() {
    const current = this.getRondaActual();
    this.storage.setRondaActual(current + 1);
    this.reiniciarRonda();
  }
}

// Export para uso global
window.RondaManager = RondaManager;
