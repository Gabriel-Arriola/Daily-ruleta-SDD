/**
 * App - Coordinator and Event Bus for Ruleta Daily Web
 * 
 * Responsabilidades:
 * - Inicializar todos los managers
 * - Actuar como event bus (pub/sub)
 * - Manejar eventos entre módulos:
 *   - CSV import → storage + tablero + UI
 *   - Ronda iniciar → ruleta
 *   - Ronda siguiente → timer.start()
 *   - Timer timeout → beep + auto-advance
 *   - Timer advance → ruleta.siguiente()
 */

class App {
  constructor() {
    // Managers
    this.storage = null;
    this.csvImporter = null;
    this.ruleta = null;
    this.timer = null;
    this.tablero = null;

    // Estado
    this._participantes = [];
    this._currentParticipante = null;
    this._isInitialized = false;
  }

  /**
   * Inicializar la aplicación
   */
  init() {
    console.log('[App] Inicializando...');

    // 1. Inicializar Storage
    this.storage = new StorageManager();
    this.storage.load();

    // 2. Inicializar CSV Importer
    this.csvImporter = new CSVImporter();

    // 3. Inicializar Ronda Manager
    this.ruleta = new RondaManager(this.storage);

    // 4. Inicializar Timer Manager
    this.timer = new TimerManager(this.storage);

    // 5. Inicializar Tablero Manager
    this.tablero = new TableroManager(this.storage);

    // 6. Cargar participantes desde storage
    const state = this.storage.getState();
    this._participantes = state.participantes || [];
    this.ruleta.init(this._participantes);
    this.timer.init();
    this.tablero.init();

    // Configurar timer select con configuración guardada
    const config = state.configuracion || {};
    const timerSelect = document.getElementById('timer-duration');
    if (timerSelect) {
      timerSelect.value = config.duracionTurno || 120;
      timerSelect.addEventListener('change', (e) => {
        const newDuration = parseInt(e.target.value, 10);
        this.storage.setConfig({ duracionTurno: newDuration });
        this.timer.setDuration(newDuration);
        this._showMessage(`Duración del turno cambiada a ${newDuration/60} min`);
      });
    }

    // 7. Registrar event listeners
    this._registerEventListeners();

    // 8. Renderizar UI inicial
    this._renderAll();

    this._isInitialized = true;
    console.log('[App] Inicialización completa');
    this._emit(APP_EVENTS.STORAGE_LOAD, { state });
  }

  /**
   * Registrar listeners para eventos entre módulos
   */
  _registerEventListeners() {
    // CSV Import
    window.addEventListener(APP_EVENTS.CSV_IMPORTED, (e) => {
      this._handleCSVImport(e.detail);
    });

    // Ronda
    window.addEventListener(APP_EVENTS.RONDA_INICIAR, () => {
      this._handleRondaIniciar();
    });

    window.addEventListener(APP_EVENTS.RONDA_SIGUIENTE, () => {
      this._handleRondaSiguiente();
    });

    // Timer
    window.addEventListener(APP_EVENTS.TIMER_TICK, (e) => {
      this._updateTimerDisplay(e.detail.remaining);
    });

    window.addEventListener(APP_EVENTS.TIMER_TIMEOUT, () => {
      this._handleTimerTimeout();
    });

    window.addEventListener(APP_EVENTS.TIMER_ADVANCE, () => {
      this._handleTimerAdvance();
    });

    window.addEventListener(APP_EVENTS.TIMER_START, (e) => {
      this._updateTimerDisplay(e.detail.remaining);
    });

    window.addEventListener(APP_EVENTS.TIMER_STOP, (e) => {
      this._updateTimerDisplay(e.detail.remaining);
    });

    // Tablero
    window.addEventListener(APP_EVENTS.TABLERO_UPDATE, () => {
      this._renderTablero();
    });

    window.addEventListener(APP_EVENTS.TABLERO_TASK_ADD, () => {
      this._renderTablero();
    });

    window.addEventListener(APP_EVENTS.TABLERO_TASK_DELETE, () => {
      this._renderTablero();
    });

    window.addEventListener(APP_EVENTS.TABLERO_TASK_TOGGLE, () => {
      this._renderTablero();
    });

    // Tablero Export/Import
    window.addEventListener(APP_EVENTS.TABLERO_EXPORT_SUCCESS, (e) => {
      this._showMessage(`Tablero exportado: ${e.detail.count} tareas`);
    });

    window.addEventListener(APP_EVENTS.TABLERO_EXPORT_ERROR, (e) => {
      this._showMessage(`Error al exportar: ${e.detail.error}`, 'error');
    });

    window.addEventListener(APP_EVENTS.TABLERO_IMPORT_SUCCESS, (e) => {
      this._showMessage(`Tablero importado: ${e.detail.count} tareas`);
    });

    window.addEventListener(APP_EVENTS.TABLERO_IMPORT_ERROR, (e) => {
      this._showMessage(`Error al importar: ${e.detail.error}`, 'error');
    });

    window.addEventListener(APP_EVENTS.TABLERO_IMPORT_PARTS_SKIPPED, (e) => {
      console.warn(`[App] ${e.detail.count} filas omitidas durante import:`, e.detail.reasons);
    });

    // Wire up Tablero export button
    const btnExport = document.getElementById('btn-export-tablero');
    if (btnExport) {
      btnExport.addEventListener('click', () => {
        const tablero = this.tablero.getTablero();
        TableroCSVExporter.download(tablero, this._participantes, 'tablero.csv');
      });
    }

    // Wire up Tablero import file input
    const csvInput = document.getElementById('tablero-csv-input');
    if (csvInput) {
      csvInput.addEventListener('change', (e) => {
        this.importTableroCSV(e.target.files[0]);
        e.target.value = ''; // Reset input for re-selection
      });
    }
  }

  /**
   * Manejar importación de CSV
   */
  _handleCSVImport({ nombres }) {
    console.log('[App] CSV importado:', nombres.length, 'participantes');

    // Filtrar duplicados
    const nuevosNombres = [];
    let duplicadosCount = 0;
    
    for (const nombre of nombres) {
      if (!isNombreDuplicado(nombre, this._participantes) && !isNombreDuplicado(nombre, nuevosNombres.map(n => ({ nombre: n })))) {
        nuevosNombres.push(nombre);
      } else {
        duplicadosCount++;
      }
    }

    if (duplicadosCount > 0) {
      this._showMessage(`Se omitieron ${duplicadosCount} participante${duplicadosCount !== 1 ? 's' : ''} duplicado${duplicadosCount !== 1 ? 's' : ''}`, 'warning');
    }

    // Convertir nombres únicos a participantes
    const nuevosParticipantes = nuevosNombres.map(nombre => createParticipante(nombre));
    this._participantes = [...this._participantes, ...nuevosParticipantes];

    // Guardar en storage
    this.storage.setParticipantes(this._participantes);

    // Inicializar ruleta
    this.ruleta.init(this._participantes);

    // Agregar devs al tablero
    nuevosParticipantes.forEach(p => {
      this.tablero.agregarDeveloper(p.id, p.nombre);
    });

    // Renderizar
    this._renderParticipantes();
    this._renderTablero();
    this._updateRuletaDisplay(null);

    console.log('[App] CSV import completado');
  }

  /**
   * Manejar inicio de ronda
   */
  _handleRondaIniciar() {
    if (this._participantes.length === 0) {
      console.warn('[App] No hay participantes para sortear');
      this._showMessage('Agrega participantes antes de sortear');
      return;
    }

    const disponibles = this.ruleta.getParticipantesRestantes();
    if (disponibles.length === 0) {
      console.warn('[App] No hay participantes disponibles');
      this._showMessage('Todos los participantes ya han participado. Usa Reset para reiniciar.', 'warning');
      return;
    }

    this._handleRondaSiguiente();
  }

  /**
   * Manejar siguiente participante
   */
  _handleRondaSiguiente() {
    if (this._participantes.length === 0) return;

    // Detener timer actual
    this.timer.stop();

    // Obtener siguiente participante
    const participante = this.ruleta.siguiente();
    
    if (!participante) {
      console.warn('[App] No hay más participantes');
      this._showMessage('Todos los participantes han participado');
      return;
    }

    this._currentParticipante = participante;
    console.log('[App] Siguiente participante:', participante.nombre);

    // Renderizar
    this._updateRuletaDisplay(participante);

    // Iniciar timer
    this.timer.reset();
    this.timer.start();

    // Verificar si la ronda quedó completa después de este sorteo
    this._checkRondaCompleta();
  }

  /**
   * Verificar si la ronda quedó completa
   */
  _checkRondaCompleta() {
    if (this.ruleta.isRondaCompleta()) {
      console.log('[App] Ronda completa!');
      this._showMessage('¡Ronda completa! Todos los participantes han participado.', 'info');
      this._updateButtonStates();
    }
  }

  /**
   * Manejar timer timeout
   */
  _handleTimerTimeout() {
    console.log('[App] Timer timeout');
    this._updateTimerDisplay(0);
    
    const config = this.storage.getState().configuracion || {};
    const duracionNotif = config.notificacionDuracion || 5;
    
    // Mostrar toast con duración configurable
    if (this._currentParticipante) {
      this._showToast(`¡Tiempo agotado para ${this._currentParticipante.nombre}!`, duracionNotif);
    } else {
      this._showToast('¡Tiempo agotado!', duracionNotif);
    }
    
    // Confetti solo cuando es el último participante de la ronda
    // (la ronda ya está completa porque fue sorteado en _handleRondaSiguiente)
    if (this.ruleta.isRondaCompleta()) {
      console.log('[App] Timer timeout del último participante - ¡Daily completa!');
      this._triggerConfetti();
      this._showMessage('¡Daily completa! Todos participaron.', 'info');
    }
    
    // El beep ya se reproduce en TimerManager
    // Auto-advance se maneja en TimerManager si está habilitado
  }

  /**
   * Manejar timer advance (auto-advance)
   */
  _handleTimerAdvance() {
    console.log('[App] Timer advance - siguiente participante');
    this._handleRondaSiguiente();
  }

  /**
   * Renderizar toda la UI
   */
  _renderAll() {
    this._renderParticipantes();
    this._renderTablero();
    this._updateRuletaDisplay(null);
    this._updateTimerDisplay(this.timer.getRemaining());
    this._updateButtonStates();
    this._updateTimerControls();
  }

  /**
   * Actualizar controles de timer según estado de participante activo
   */
  _updateTimerControls() {
    const btnStart = document.querySelector('[onclick="app.startTimer()"]');
    const btnPause = document.querySelector('[onclick="app.pauseTimer()"]');
    
    const hasActiveParticipant = this._currentParticipante !== null;
    
    // Deshabilitar controles excepto reset cuando no hay participante activo
    if (btnStart) btnStart.disabled = !hasActiveParticipant;
    if (btnPause) btnPause.disabled = !hasActiveParticipant;
  }

  /**
   * Renderizar lista de participantes
   */
  _renderParticipantes() {
    const container = document.getElementById('participantes-list');
    if (!container) return;

    const historial = this.ruleta.getHistorial();

    if (this._participantes.length === 0) {
      container.innerHTML = '<p class="empty-message">No hay participantes. Importa un CSV.</p>';
      return;
    }

    container.innerHTML = this._participantes.map(p => {
      const usado = historial.includes(p.id);
      return `
      <li class="participante-item" data-id="${p.id}">
        <span class="participante-nombre ${usado ? 'usado' : ''}" ondblclick="app.editParticipanteNombre('${p.id}')">${this._escapeHtml(p.nombre)}</span>
        <button class="btn-edit-participante" onclick="app.editParticipanteNombre('${p.id}')" aria-label="Editar ${p.nombre}">✏️</button>
        <button class="btn-remove-participante" onclick="app.removeParticipante('${p.id}')" aria-label="Eliminar ${p.nombre}">×</button>
      </li>
    `}).join('');
  }

  /**
   * Renderizar tablero
   */
  _renderTablero() {
    const container = document.getElementById('tablero-grid');
    if (!container) return;

    const tablero = this.tablero.getTablero();
    const developers = Object.keys(tablero);

    if (developers.length === 0) {
      container.innerHTML = '<p class="empty-message">El tablero está vacío.</p>';
      return;
    }

    container.innerHTML = developers.map(devId => {
      const tareas = tablero[devId];
      const devParticipante = this._participantes.find(p => p.id === devId);
      const nombre = devParticipante ? devParticipante.nombre : devId;
      const isCollapsed = this.tablero.isCollapsed(devId);

      return `
        <div class="dev-card ${isCollapsed ? 'collapsed' : ''}" data-dev-id="${devId}">
          <div class="dev-header" onclick="app.tablero.toggleCollapse('${devId}')" role="button" tabindex="0" aria-expanded="${!isCollapsed}">
            <h3 class="dev-nombre">${this._escapeHtml(nombre)}</h3>
            <span class="task-count">${tareas.length} tarea${tareas.length !== 1 ? 's' : ''}</span>
            <span class="collapse-icon">${isCollapsed ? '▼' : '▲'}</span>
          </div>
          <div class="dev-tareas">
            <ul class="tarea-list">
              ${tareas.map(t => `
                <li class="tarea-item ${t.completada ? 'completada' : ''}" data-tarea-id="${t.id}">
                  <input type="checkbox" ${t.completada ? 'checked' : ''} 
                    onchange="app.toggleTarea('${devId}', '${t.id}')" 
                    aria-label="Marcar ${t.texto} como completada">
                  <span class="tarea-texto" onclick="app.toggleTarea('${devId}', '${t.id}')">${this._escapeHtml(t.texto)}</span>
                  <button class="btn-delete-tarea" onclick="app.eliminarTarea('${devId}', '${t.id}')" aria-label="Eliminar tarea">×</button>
                </li>
              `).join('')}
            </ul>
            <div class="add-tarea-form">
              <input type="text" placeholder="Nueva tarea..." 
                onkeydown="if(event.key==='Enter')app.agregarTarea('${devId}', this.value);this.value=''"
                aria-label="Nueva tarea para ${nombre}">
              <button onclick="const inp=this.previousElementSibling;app.agregarTarea('${devId}', inp.value);inp.value=''" aria-label="Agregar tarea">+</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  /**
   * Actualizar display de ruleta
   */
  _updateRuletaDisplay(participante) {
    const display = document.getElementById('ruleta-display');
    const nameDisplay = document.getElementById('ruleta-nombre');
    const historial = document.getElementById('ruleta-historial');
    const ruletaWheel = display?.querySelector('.ruleta-wheel');

    if (display) {
      if (participante) {
        display.classList.remove('empty');
        display.classList.add('spinning');
        
        // Generar ruleta SVG con participantes disponibles
        if (ruletaWheel) {
          const disponibles = this.ruleta.getParticipantesRestantes();
          if (disponibles.length > 0) {
            ruletaWheel.innerHTML = this._generateRuletaSVG(disponibles);
          }
        }
        
        // Animación de ruleta
        setTimeout(() => {
          display.classList.remove('spinning');
          if (nameDisplay) nameDisplay.textContent = participante.nombre;
        }, 500);
      } else {
        display.classList.add('empty');
        display.classList.remove('spinning');
        if (nameDisplay) nameDisplay.textContent = '—';
        
        // Mostrar ruleta con todos los participantes al inicio
        if (ruletaWheel && this._participantes.length > 0) {
          ruletaWheel.innerHTML = this._generateRuletaSVG(this._participantes);
        }
      }
    }

    if (historial) {
      const historialList = this.ruleta.getHistorial();
      const historialNombres = historialList.map(id => {
        const p = this._participantes.find(p => p.id === id);
        return p ? p.nombre : '?';
      });
      historial.textContent = historialNombres.length > 0 
        ? `Ya sorteados: ${historialNombres.join(', ')}`
        : 'Nadie ha sorteado aún';
    }

    // Actualizar participantes con clase usado
    this._renderParticipantes();
    
    // Actualizar estado de botones
    this._updateButtonStates();
    
    // Actualizar controles de timer
    this._updateTimerControls();
  }

  /**
   * Generar SVG de ruleta con N porciones
   * @param {Array} participantes - Lista de participantes
   * @returns {string} HTML del SVG
   */
  _generateRuletaSVG(participantes) {
    if (!participantes || participantes.length === 0) {
      return '<div class="ruleta-empty">Sin participantes</div>';
    }

    const COLORS = [
      '#4a90d9', '#9b59b6', '#28a745', '#ffc107', 
      '#dc3545', '#6c757d', '#17a2b8', '#e83e8c'
    ];
    
    const count = participantes.length;
    const anglePerSlice = 360 / count;
    const size = 120;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 4;

    let paths = '';
    let labels = '';

    participantes.forEach((p, i) => {
      const startAngle = i * anglePerSlice - 90; // Start from top
      const endAngle = startAngle + anglePerSlice;
      const midAngle = startAngle + anglePerSlice / 2;

      const x1 = cx + radius * Math.cos(startAngle * Math.PI / 180);
      const y1 = cy + radius * Math.sin(startAngle * Math.PI / 180);
      const x2 = cx + radius * Math.cos(endAngle * Math.PI / 180);
      const y2 = cy + radius * Math.sin(endAngle * Math.PI / 180);

      const largeArc = anglePerSlice > 180 ? 1 : 0;
      const color = COLORS[i % COLORS.length];

      paths += `<path d="M${cx},${cy} L${x1},${y1} A${radius},${radius} 0 ${largeArc},1 ${x2},${y2} Z" fill="${color}" stroke="white" stroke-width="1"/>`;

      // Label position (middle of slice)
      const labelRadius = radius * 0.65;
      const labelX = cx + labelRadius * Math.cos(midAngle * Math.PI / 180);
      const labelY = cy + labelRadius * Math.sin(midAngle * Math.PI / 180);

      // Truncate name if too long
      let displayName = p.nombre;
      if (displayName.length > 8) {
        displayName = displayName.substring(0, 6) + '...';
      }

      labels += `<text x="${labelX}" y="${labelY}" text-anchor="middle" dominant-baseline="middle" 
        fill="white" font-size="${count > 6 ? '7' : '9'}" font-weight="500"
        transform="rotate(${midAngle + 90}, ${labelX}, ${labelY})">${this._escapeHtml(displayName)}</text>`;
    });

    return `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <g>${paths}</g>
        <g>${labels}</g>
      </svg>
      <div class="ruleta-pointer">▶</div>
    `;
  }

  /**
   * Actualizar estados de botones según condición de ronda
   */
  _updateButtonStates() {
    const btnSortear = document.getElementById('btn-sortear');
    const btnReset = document.getElementById('btn-reset');
    
    if (!btnSortear || !btnReset) return;

    const isRondaCompleta = this.ruleta.isRondaCompleta();
    const participantesDisponibles = this.ruleta.getParticipantesRestantes().length > 0;

    // Deshabilitar Sortear si no hay participantes o ronda completa
    btnSortear.disabled = !participantesDisponibles || isRondaCompleta;
    
    // Reset siempre habilitado
    btnReset.disabled = false;
  }

  /**
   * Trigger confetti animation
   */
  _triggerConfetti() {
    if (typeof confetti !== 'function') {
      console.warn('[App] Confetti library not loaded');
      return;
    }

    const duration = 3000;
    const end = Date.now() + duration;

    const colors = ['#4a90d9', '#9b59b6', '#28a745', '#ffc107', '#dc3545'];

    (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  }

  /**
   * Mostrar toast de notificación
   * @param {string} mensaje - Mensaje a mostrar
   * @param {number} duracion - Duración en segundos
   */
  _showToast(mensaje, duracion = 5) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    // Cancelar toast anterior si existe
    if (this._currentToastTimeout) {
      clearTimeout(this._currentToastTimeout);
    }

    // Remover toast anterior
    const existingToast = container.querySelector('.toast-notification');
    if (existingToast) {
      existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.textContent = mensaje;
    toast.setAttribute('role', 'alert');
    container.appendChild(toast);

    // Auto-ocultar
    this._currentToastTimeout = setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 300);
    }, duracion * 1000);
  }

  /**
   * Actualizar display de timer
   */
  _updateTimerDisplay(remaining) {
    const display = document.getElementById('timer-display');
    if (!display) return;

    const minutes = Math.floor(remaining / 60);
    const seconds = Math.floor(remaining % 60);
    display.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    // Cambiar color cuando queda poco tiempo
    if (remaining <= 10) {
      display.classList.add('warning');
    } else {
      display.classList.remove('warning');
    }
  }

  /**
   * Emitir evento personalizado
   */
  _emit(event, data = {}) {
    window.dispatchEvent(new CustomEvent(event, { detail: data }));
  }

  /**
   * Mostrar mensaje al usuario
   * @param {string} message - Mensaje a mostrar
   * @param {string} type - Tipo de mensaje: 'info' | 'warning' | 'error'
   */
  _showMessage(message, type = 'info') {
    // Simple alert para MVP - puede mejorar con toast
    const msgEl = document.getElementById('app-message');
    if (msgEl) {
      // Limpiar clases anteriores
      msgEl.classList.remove('show', 'warning', 'error');
      
      // Aplicar nueva clase de tipo
      if (type !== 'info') {
        msgEl.classList.add(type);
      }
      
      msgEl.textContent = message;
      msgEl.classList.add('show');
      setTimeout(() => msgEl.classList.remove('show'), 3000);
    } else {
      console.log('[App]', message);
    }
  }

  /**
   * Escapar HTML para evitar XSS
   */
  _escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // ============================================
  // Métodos públicos para handlers HTML
  // ============================================

  /**
   * Importar CSV desde file input
   */
  importCSV(file) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const nombres = this.csvImporter.parse(e.target.result);
        
        if (nombres.length === 0) {
          this._showMessage('No se encontraron participantes en el CSV');
          return;
        }

        this._emit(APP_EVENTS.CSV_IMPORTED, { nombres });
      } catch (error) {
        console.error('[App] Error al parsear CSV:', error);
        this._showMessage('Error al leer el archivo CSV');
      }
    };
    reader.readAsText(file);
  }

  /**
   * Importar tablero desde file input CSV
   */
  importTableroCSV(file) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const { tablero: tableroData, skipped } = TableroCSVImporter.parse(e.target.result, this._participantes);
        
        if (Object.keys(tableroData).length === 0) {
          if (skipped.length > 0) {
            this._showMessage(`No se importó nada. ${skipped.length} tareas sin participante matching.`, 'warning');
          } else {
            this._showMessage('No se encontraron tareas en el CSV', 'warning');
          }
          return;
        }

        // Validar datos
        const validation = TableroCSVImporter.validate(tableroData);
        if (!validation.valid) {
          console.warn('[App] Validación de CSV:', validation.errors);
        }

        // Actualizar tablero
        this.tablero.setTablero(tableroData);
        
        // Dispatch success event
        const totalTareas = Object.values(tableroData).flat().length;
        const skippedMsg = skipped.length > 0 ? ` (${skipped.length} ignoradas)` : '';
        window.dispatchEvent(new CustomEvent(APP_EVENTS.TABLERO_IMPORT_SUCCESS, {
          detail: { count: totalTareas, skipped: skipped.length }
        }));

        // Re-render
        this._renderTablero();

        console.log('[App] Tablero importado correctamente');
        this._showMessage(`${totalTareas} tarea${totalTareas !== 1 ? 's' : ''} importada${skippedMsg}`);
      } catch (error) {
        console.error('[App] Error al importar tablero CSV:', error);
        window.dispatchEvent(new CustomEvent(APP_EVENTS.TABLERO_IMPORT_ERROR, {
          detail: { error: error.message }
        }));
        this._showMessage('Error al importar el archivo CSV del tablero');
      }
    };
    reader.readAsText(file);
  }

  /**
   * Agregar participante manualmente
   */
  addParticipante(nombre) {
    if (!nombre || nombre.trim() === '') return;

    // Validar duplicados
    if (isNombreDuplicado(nombre, this._participantes)) {
      this._showMessage(`"${nombre.trim()}" ya está en la lista de participantes`, 'warning');
      return;
    }

    const nuevo = createParticipante(nombre.trim());
    this._participantes.push(nuevo);
    this.storage.setParticipantes(this._participantes);
    this.ruleta.init(this._participantes);
    this.tablero.agregarDeveloper(nuevo.id, nuevo.nombre);
    this._renderParticipantes();
    this._renderTablero();
    this._updateRuletaDisplay(null);
    this._updateButtonStates();
  }

  /**
   * Eliminar participante
   */
  removeParticipante(id) {
    // Dispatch PARTICIPANT_REMOVED before removing from list
    this._emit(APP_EVENTS.PARTICIPANT_REMOVED, { devId: id });
    
    this._participantes = this._participantes.filter(p => p.id !== id);
    this.storage.setParticipantes(this._participantes);
    this.ruleta.init(this._participantes);
    this._renderParticipantes();
    this._updateRuletaDisplay(null);
    this._updateButtonStates();
    
    // Si el participante eliminado era el actual, limpiar
    if (this._currentParticipante && this._currentParticipante.id === id) {
      this._currentParticipante = null;
      this._updateTimerControls();
    }
  }

  /**
   * Editar nombre de participante (inline)
   */
  editParticipanteNombre(id) {
    const participante = this._participantes.find(p => p.id === id);
    if (!participante) return;

    const span = document.querySelector(`.participante-item[data-id="${id}"] .participante-nombre`);
    if (!span) return;

    const input = document.createElement('input');
    input.type = 'text';
    input.value = participante.nombre;
    input.className = 'participante-edit-input';
    input.setAttribute('aria-label', 'Editar nombre del participante');
    
    // Reemplazar span con input
    span.replaceWith(input);
    input.focus();
    input.select();

    const save = () => {
      const newName = input.value.trim();
      if (newName && newName !== participante.nombre) {
        // Validar duplicados
        if (isNombreDuplicado(newName, this._participantes.filter(p => p.id !== id))) {
          this._showMessage(`"${newName}" ya está en la lista de participantes`, 'warning');
          // Mantener input para corregir
          input.focus();
          return;
        }
        
        participante.nombre = newName;
        this.storage.setParticipantes(this._participantes);
        // Actualizar tablero si existe
        this.tablero.agregarDeveloper(id, newName); // Esto actualizará el nombre si ya existe
      }
      this._renderParticipantes();
    };

    input.addEventListener('blur', save);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        save();
      } else if (e.key === 'Escape') {
        this._renderParticipantes(); // Cancelar
      }
    });
  }

  /**
   * Iniciar ronda
   */
  iniciarRonda() {
    this._emit(APP_EVENTS.RONDA_INICIAR);
  }

  /**
   * Siguiente participante (btn)
   */
  siguienteParticipante() {
    this._emit(APP_EVENTS.RONDA_SIGUIENTE);
  }

  /**
   * Resetear ronda
   */
  resetRonda() {
    this.ruleta.reiniciarRonda();
    this.timer.reset();
    this._updateRuletaDisplay(null);
    this._updateTimerDisplay(this.timer.getRemaining());
    console.log('[App] Ronda reseteada');
    this._showMessage('Ronda reiniciada');
  }

  // Timer controls
  startTimer() {
    this.timer.start();
  }

  pauseTimer() {
    this.timer.pause();
  }

  resetTimer() {
    this.timer.reset();
  }

  // Tablero controls
  agregarTarea(devId, texto) {
    this.tablero.agregarTarea(devId, texto);
  }

  eliminarTarea(devId, tareaId) {
    this.tablero.eliminarTarea(devId, tareaId);
  }

  toggleTarea(devId, tareaId) {
    this.tablero.toggleTarea(devId, tareaId);
  }

  // Config Modal
  toggleConfigModal() {
    const modal = document.getElementById('config-modal');
    if (!modal) return;

    const isShowing = modal.classList.contains('show');
    if (isShowing) {
      modal.classList.remove('show');
      modal.setAttribute('aria-hidden', 'true');
    } else {
      // Cargar configuración actual
      const config = this.storage.getState().configuracion || {};
      document.getElementById('config-duration').value = config.duracionTurno || 120;
      document.getElementById('config-auto-advance').checked = config.autoAdvance || false;
      document.getElementById('config-extra-time').value = config.tiempoExtra || 30;
      document.getElementById('notif-duration').value = config.notificacionDuracion || 5;
      
      modal.classList.add('show');
      modal.setAttribute('aria-hidden', 'false');
    }
  }

  saveConfig() {
    const duration = parseInt(document.getElementById('config-duration').value, 10);
    const autoAdvance = document.getElementById('config-auto-advance').checked;
    const extraTime = parseInt(document.getElementById('config-extra-time').value, 10);
    const notifDuration = parseInt(document.getElementById('notif-duration').value, 10);

    // Validar duración de notificación
    if (isNaN(notifDuration) || notifDuration < 1 || notifDuration > 30) {
      this._showMessage('Duración de notificación inválida (1-30 segundos)', 'error');
      return;
    }

    this.storage.setConfig({
      duracionTurno: duration,
      autoAdvance: autoAdvance,
      tiempoExtra: extraTime,
      notificacionDuracion: notifDuration
    });

    // Actualizar timer
    this.timer.setDuration(duration);
    this.timer.setAutoAdvanceDelay(extraTime * 1000 / 15); // Approx 2s for 30s extra

    // Actualizar select de duración en timer section
    const timerSelect = document.getElementById('timer-duration');
    if (timerSelect) timerSelect.value = duration;

    this._showMessage('Configuración guardada');
    this.toggleConfigModal();
  }

  /**
   * Limpiar TODOS los datos y recargar
   */
  limpiarTodo() {
    if (!confirm('¿Estás seguro de que querés limpiar TODOS los datos?\n\nEsto eliminará:\n- Participantes\n- Tablero de tareas\n- Historial de rondas\n\nEsta acción no se puede deshacer.')) {
      return;
    }

    // Limpiar storage completamente
    this.storage.resetAll();

    // Recargar la página para reiniciar todo
    location.reload();
  }
}

// ============================================
// Inicialización
// ============================================

// Crear instancia global
window.app = new App();

// Inicializar cuando DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  window.app.init();
});
