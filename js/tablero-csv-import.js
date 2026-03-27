/**
 * TableroCSVImporter - Importar tablero desde CSV
 * 
 * Responsabilidades:
 * - Reutilizar CSVImporter para parsing básico de CSV
 * - Validar estructura de datos (nombre, texto, etc.)
 * - Hacer match de nombre con participantes existentes
 */

class TableroCSVImporter {
  /**
   * Parsear contenido CSV a estructura de tablero
   * @param {string} csvContent - Contenido del archivo CSV
   * @param {Object[]} participantes - Lista de participantes [{id, nombre}]
   * @returns {{tablero: Object.<string, Tarea[]>, skipped: string[]}}
   */
  static parse(csvContent, participantes = []) {
    if (!csvContent || typeof csvContent !== 'string') {
      console.warn('[TableroCSVImporter] Contenido inválido');
      return { tablero: {}, skipped: [] };
    }

    const trimmed = csvContent.trim();
    if (trimmed === '') {
      console.log('[TableroCSVImporter] CSV vacío');
      return { tablero: {}, skipped: [] };
    }

    const csvImporter = new CSVImporter();
    const lines = csvImporter.parseRaw(trimmed);

    if (lines.length === 0) {
      return { tablero: {}, skipped: [] };
    }

    // Buscar header nombre
    const headerIndex = this._findHeaderIndex(lines[0]);

    if (headerIndex === -1) {
      console.warn('[TableroCSVImporter] No se encontró header "nombre"');
      return { tablero: {}, skipped: [] };
    }

    // Crear mapa nombre -> id para lookup (case insensitive)
    const nombreToId = {};
    for (const p of participantes) {
      nombreToId[p.nombre.toLowerCase()] = p.id;
    }

    // Parsear filas de datos
    const dataLines = lines.slice(1);
    return this._parseDataRows(dataLines, headerIndex, nombreToId);
  }

  /**
   * Validar datos parseados
   * @param {Object.<string, Tarea[]>} data - Tablero a validar
   * @returns {{valid: boolean, errors: string[]}}
   */
  static validate(data) {
    const errors = [];

    if (!data || typeof data !== 'object') {
      errors.push('Datos inválidos');
      return { valid: false, errors };
    }

    // Verificar que cada entrada tenga la estructura correcta
    for (const [devId, tareas] of Object.entries(data)) {
      if (!Array.isArray(tareas)) {
        errors.push(`ID "${devId}": debe ser un array de tareas`);
        continue;
      }

      for (const tarea of tareas) {
        if (!tarea.id) {
          errors.push(`Tarea sin ID para "${devId}"`);
        }
        if (!tarea.texto) {
          errors.push(`Tarea sin texto para "${devId}"`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Buscar índice de columna "nombre" (case insensitive)
   */
  static _findHeaderIndex(headerRow) {
    const normalizedHeader = headerRow.map(h => h.toLowerCase().trim());
    const index = normalizedHeader.indexOf('nombre');
    return index;
  }

  /**
   * Validar fila individual (lógica de negocio)
   * @param {string} nombre - Nombre del participante
   * @param {string} texto - Texto de la tarea
   * @returns {{valid: boolean, error?: string}}
   */
  static _validateRow(nombre, texto) {
    if (!nombre || nombre.trim() === '') {
      return { valid: false, error: 'nombre vacío' };
    }
    if (!texto || texto.trim() === '') {
      return { valid: false, error: 'texto vacío' };
    }
    return { valid: true };
  }

  /**
   * Parsear filas de datos al formato de tablero
   */
  static _parseDataRows(dataLines, nombreColumnIndex, nombreToId) {
    const tablero = {};
    const skipped = [];

    for (const line of dataLines) {
      // Ignorar líneas vacías
      if (!line || line.length === 0) {
        continue;
      }

      const nombre = line[nombreColumnIndex];
      
      // Verificar que tenga nombre
      if (!nombre || nombre.trim() === '') {
        skipped.push({ reason: 'nombre vacío', line });
        continue;
      }

      // Buscar el devId correspondiente al nombre (case insensitive)
      const devId = nombreToId[nombre.toLowerCase()];
      
      if (!devId) {
        skipped.push({ reason: `participante "${nombre}" no existe`, line });
        continue;
      }

      // Extraer texto (columna 1) y completada (columna 2)
      const texto = line[1] || '';
      const completadaRaw = line[2] || '';
      const completada = completadaRaw.trim() !== '' && completadaRaw.toLowerCase() !== 'false';

      if (!texto.trim()) {
        skipped.push({ reason: 'texto vacío', nombre });
        continue;
      }

      // Crear tarea con ID generado (para mantener estructura consistente)
      const tarea = {
        id: generateId(),
        texto: texto.trim(),
        completada: completada
      };

      if (!tablero[devId]) {
        tablero[devId] = [];
      }
      tablero[devId].push(tarea);
    }

    if (skipped.length > 0) {
      console.warn(`[TableroCSVImporter] ${skipped.length} filas ignoradas:`, skipped);
      window.dispatchEvent(new CustomEvent(APP_EVENTS.TABLERO_IMPORT_PARTS_SKIPPED, {
        detail: { count: skipped.length, reasons: skipped }
      }));
    }

    const totalTareas = Object.values(tablero).flat().length;
    console.log(`[TableroCSVImporter] ${totalTareas} tareas importadas, ${skipped.length} ignoradas`);
    return { tablero, skipped };
  }
}

// Export para uso global
window.TableroCSVImporter = TableroCSVImporter;
