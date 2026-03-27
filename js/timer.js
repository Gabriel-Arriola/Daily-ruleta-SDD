/**
 * TimerManager - Temporizador regresivo con drift correction
 * 
 * Responsabilidades:
 * - Countdown desde tiempo configurado
 * - Date.now() anchor para drift correction
 * - Web Audio API beep al llegar a cero
 * - Auto-advance después de delay
 */

class TimerManager {
  /**
   * @param {StorageManager} storage - Instancia de StorageManager
   */
  constructor(storage) {
    this.storage = storage;
    this._duration = 120; // segundos por defecto
    this._remaining = 0;
    this._isRunning = false;
    this._intervalId = null;
    this._startTime = null;
    this._pausedTime = null;
    this._audioContext = null;
    this._autoAdvanceDelay = 2000; // 2 segundos
    this._tickInterval = 100; // actualizar cada 100ms para smoothness
  }

  /**
   * Inicializar timer con duración configurada
   */
  init() {
    const config = this.storage.getState().configuracion || {};
    this._duration = config.duracionTurno || 120;
    this._autoAdvanceDelay = (config.tiempoExtra || 30) * 1000 / 15; // ~2s para 30s extra
    this._remaining = this._duration;
    console.log(`[TimerManager] Inicializado: ${this._duration}s`);
  }

  /**
   * Iniciar countdown
   */
  start() {
    if (this._isRunning) {
      console.warn('[TimerManager] Timer ya corriendo');
      return;
    }

    // Si estaba en pausa, continuar desde ahí
    if (this._pausedTime !== null) {
      this._remaining = this._pausedTime;
      this._pausedTime = null;
    } else {
      this._remaining = this._duration;
    }

    this._isRunning = true;
    this._startTime = Date.now();
    
    console.log(`[TimerManager] Started: ${this._remaining}s`);
    this._emit(APP_EVENTS.TIMER_START, { remaining: this._remaining });

    // Iniciar interval
    this._intervalId = setInterval(() => this._tick(), this._tickInterval);
  }

  /**
   * Pausar timer
   */
  pause() {
    if (!this._isRunning) return;

    this._pausedTime = this._remaining;
    this._stopInterval();
    this._isRunning = false;
    console.log(`[TimerManager] Paused at: ${this._pausedTime}s`);
    this._emit(APP_EVENTS.TIMER_STOP, { remaining: this._pausedTime });
  }

  /**
   * Resetear timer
   */
  reset() {
    this._stopInterval();
    this._remaining = this._duration;
    this._isRunning = false;
    this._pausedTime = null;
    this._startTime = null;
    console.log('[TimerManager] Reset');
    this._emit(APP_EVENTS.TIMER_TICK, { remaining: this._remaining });
  }

  /**
   * Detener timer completamente
   */
  stop() {
    this._stopInterval();
    this._isRunning = false;
    this._pausedTime = null;
    this._startTime = null;
    console.log('[TimerManager] Stopped');
  }

  /**
   * Obtener tiempo restante en segundos
   * @returns {number}
   */
  getRemaining() {
    return Math.ceil(this._remaining);
  }

  /**
   * Verificar si está corriendo
   * @returns {boolean}
   */
  isRunning() {
    return this._isRunning;
  }

  /**
   * Configurar duración
   * @param {number} seconds 
   */
  setDuration(seconds) {
    this._duration = seconds;
    if (!this._isRunning) {
      this._remaining = seconds;
    }
  }

  /**
   * Configurar delay de auto-advance
   * @param {number} ms 
   */
  setAutoAdvanceDelay(ms) {
    this._autoAdvanceDelay = ms;
  }

  /**
   * Tick interno - maneja countdown y drift correction
   */
  _tick() {
    if (!this._isRunning) return;

    // Calcular tiempo real transcurrido usando Date.now() anchor
    const elapsed = (Date.now() - this._startTime) / 1000;
    const expectedRemaining = this._duration - elapsed;

    // Drift correction: si el tab estuvo en background, corregir
    if (expectedRemaining < 0) {
      this._remaining = Math.max(0, expectedRemaining);
    } else {
      this._remaining = expectedRemaining;
    }

    // Emitir evento de tick
    this._emit(APP_EVENTS.TIMER_TICK, { remaining: this.getRemaining() });

    // Verificar si llegó a cero
    if (this._remaining <= 0) {
      this._onTimeout();
    }
  }

  /**
   * Manejar timeout (llegó a cero)
   */
  _onTimeout() {
    this._stopInterval();
    this._remaining = 0;
    this._isRunning = false;
    
    console.log('[TimerManager] Timeout!');
    this._emit(APP_EVENTS.TIMER_TIMEOUT, { remaining: 0 });

    // Reproducir beep
    this._playBeep();

    // Auto-advance después de delay
    const config = this.storage.getState().configuracion || {};
    if (config.autoAdvance) {
      setTimeout(() => {
        console.log('[TimerManager] Auto-advancing...');
        this._emit(APP_EVENTS.TIMER_ADVANCE, {});
      }, this._autoAdvanceDelay);
    }
  }

  /**
   * Reproducir beep usando Web Audio API
   */
  _playBeep() {
    try {
      // Crear audio context si no existe
      if (!this._audioContext) {
        this._audioContext = new (window.AudioContext || window.webkitAudioContext)();
      }

      // Crear oscillator
      const oscillator = this._audioContext.createOscillator();
      const gainNode = this._audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this._audioContext.destination);

      // Configurar beep
      oscillator.frequency.value = 800; // Hz
      oscillator.type = 'sine';

      // Volumen (start low, fade out)
      gainNode.gain.setValueAtTime(0.5, this._audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this._audioContext.currentTime + 0.5);

      // Reproducir
      oscillator.start(this._audioContext.currentTime);
      oscillator.stop(this._audioContext.currentTime + 0.5);

      console.log('[TimerManager] Beep reproducido');
    } catch (error) {
      console.error('[TimerManager] Error al reproducir beep:', error);
    }
  }

  /**
   * Detener interval
   */
  _stopInterval() {
    if (this._intervalId) {
      clearInterval(this._intervalId);
      this._intervalId = null;
    }
  }

  /**
   * Emitir evento
   */
  _emit(event, data) {
    if (typeof window !== 'undefined' && window.dispatchEvent) {
      window.dispatchEvent(new CustomEvent(event, { detail: data }));
    }
  }
}

// Export para uso global
window.TimerManager = TimerManager;
