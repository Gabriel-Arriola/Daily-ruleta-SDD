/**
 * CSVImporter - Parser de archivos CSV para importar participantes
 * 
 * Responsabilidades:
 * - Auto-detectar delimitador (, o ;)
 * - Normalizar headers (buscar "nombre")
 * - Trim de nombres
 * - Ignorar filas vacías
 * - Manejar CSV vacío gracefully
 */

class CSVImporter {
  constructor() {
    this.delimiters = [',', ';', '\t'];
  }

  /**
   * Parsear contenido CSV a filas crudas (sin extracción de nombres)
   * @param {string} csvContent - Contenido del archivo CSV
   * @returns {string[][]} Array de filas (cada fila es array de campos)
   */
  parseRaw(csvContent) {
    if (!csvContent || typeof csvContent !== 'string') {
      return [];
    }

    const trimmed = csvContent.trim();
    if (trimmed === '') {
      return [];
    }

    const delimiter = this._detectDelimiter(trimmed);
    return this._parseLines(trimmed, delimiter);
  }

  /**
   * Parsear contenido CSV
   * @param {string} csvContent - Contenido del archivo CSV
   * @returns {string[]} Array de nombres de participantes
   */
  parse(csvContent) {
    // Validar que no esté vacío
    if (!csvContent || typeof csvContent !== 'string') {
      console.warn('[CSVImporter] Contenido inválido');
      return [];
    }

    const trimmed = csvContent.trim();
    
    if (trimmed === '') {
      console.log('[CSVImporter] CSV vacío');
      return [];
    }

    // Auto-detectar delimitador
    const delimiter = this._detectDelimiter(trimmed);
    console.log(`[CSVImporter] Delimitador detectado: "${delimiter}"`);

    // Parsear líneas
    const lines = this._parseLines(trimmed, delimiter);
    
    if (lines.length === 0) {
      return [];
    }

    // Buscar header "nombre"
    const headerIndex = this._findHeaderIndex(lines[0]);
    
    if (headerIndex === -1) {
      console.warn('[CSVImporter] No se encontró header "nombre"');
      // Si no hay header, asumir que la primera columna es nombre
      return this._extractNamesFromLines(lines, 0);
    }

    // Extraer nombres desde la fila después del header
    const dataLines = lines.slice(1);
    return this._extractNamesFromLines(dataLines, headerIndex);
  }

  /**
   * Detectar delimitador automáticamente
   */
  _detectDelimiter(content) {
    const firstLine = content.split('\n')[0];
    
    let maxCount = 0;
    let bestDelimiter = ',';

    for (const d of this.delimiters) {
      const count = (firstLine.match(new RegExp(this._escapeRegex(d), 'g')) || []).length;
      if (count > maxCount) {
        maxCount = count;
        bestDelimiter = d;
      }
    }

    return bestDelimiter;
  }

  /**
   * Parsear líneas manejando quoted strings
   */
  _parseLines(content, delimiter) {
    const lines = [];
    let currentLine = '';
    let inQuotes = false;

    for (let i = 0; i < content.length; i++) {
      const char = content[i];

      if (char === '"') {
        inQuotes = !inQuotes;
        currentLine += char;
      } else if (char === delimiter && !inQuotes) {
        // Fin de campo
        currentLine += '|'; // Temporal separator
      } else if (char === '\n' && !inQuotes) {
        // Fin de línea
        if (currentLine.trim()) {
          lines.push(currentLine);
        }
        currentLine = '';
      } else {
        currentLine += char;
      }
    }

    // última línea
    if (currentLine.trim()) {
      lines.push(currentLine);
    }

    // Separar campos
    return lines.map(line => line.split('|').map(field => field.trim().replace(/^"|"$/g, '')));
  }

  /**
   * Buscar índice de columna "nombre" (case insensitive)
   */
  _findHeaderIndex(headerRow) {
    const normalizedHeader = headerRow.map(h => h.toLowerCase().trim());
    
    // Buscar variaciones comunes de "nombre"
    const possibleNames = ['nombre', 'name', 'participante', 'desarrollador', 'dev'];
    
    for (const name of possibleNames) {
      const index = normalizedHeader.indexOf(name);
      if (index !== -1) {
        return index;
      }
    }

    return -1;
  }

  /**
   * Extraer nombres de las filas
   */
  _extractNamesFromLines(lines, nameColumnIndex) {
    const names = [];

    for (const line of lines) {
      // Ignorar líneas vacías
      if (!line || line.length === 0) {
        continue;
      }

      const name = line[nameColumnIndex];
      
      // Ignorar si está vacío o es solo whitespace
      if (!name || name.trim() === '') {
        continue;
      }

      // Trim y agregar
      names.push(name.trim());
    }

    console.log(`[CSVImporter] ${names.length} participantes extraídos`);
    return names;
  }

  /**
   * Helper para escapar regex
   */
  _escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}

// Export para uso global
window.CSVImporter = CSVImporter;
