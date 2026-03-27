/**
 * TableroCSVExporter - Exportar tablero a CSV
 * 
 * Responsabilidades:
 * - Serializar tablero a formato CSV legible (usa nombre, no devId)
 * - Generar descarga de archivo
 */

class TableroCSVExporter {
  /**
   * Serializar tablero a string CSV
   * @param {Object.<string, Tarea[]>} tablero - Estado del tablero
   * @param {Object[]} participantes - Lista de participantes [{id, nombre}]
   * @returns {string} Contenido CSV con header nombre,texto,completada
   */
  static serialize(tablero, participantes = []) {
    if (!tablero || typeof tablero !== 'object') {
      console.warn('[TableroCSVExporter] Tablero inválido');
      return 'nombre,texto,completada\n';
    }

    // Crear mapa devId -> nombre para lookup rápido
    const devIdToNombre = {};
    for (const p of participantes) {
      devIdToNombre[p.id] = p.nombre;
    }

    const lines = ['nombre,texto,completada'];
    
    for (const [devId, tareas] of Object.entries(tablero)) {
      const nombre = devIdToNombre[devId] || devId; // Fallback al devId si no encuentra nombre
      
      for (const tarea of tareas) {
        // Escapar campos que puedan contener comas o quotes
        const texto = tarea.texto ? tarea.texto.replace(/"/g, '""') : '';
        const completada = tarea.completada ? 'true' : '';
        lines.push(`"${nombre}","${texto}",${completada}`);
      }
    }

    console.log(`[TableroCSVExporter] Serializadas ${lines.length - 1} tareas`);
    return lines.join('\n');
  }

  /**
   * Descargar tablero como archivo CSV
   * @param {Object.<string, Tarea[]>} tablero - Estado del tablero
   * @param {Object[]} participantes - Lista de participantes
   * @param {string} filename - Nombre del archivo (default: 'tablero.csv')
   */
  static download(tablero, participantes = [], filename = 'tablero.csv') {
    try {
      const csvContent = TableroCSVExporter.serialize(tablero, participantes);
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
      
      console.log(`[TableroCSVExporter] Descargado: ${filename}`);
      window.dispatchEvent(new CustomEvent(APP_EVENTS.TABLERO_EXPORT_SUCCESS, { 
        detail: { filename, count: Object.values(tablero).flat().length } 
      }));
    } catch (error) {
      console.error('[TableroCSVExporter] Error al exportar:', error);
      window.dispatchEvent(new CustomEvent(APP_EVENTS.TABLERO_EXPORT_ERROR, { 
        detail: { error: error.message } 
      }));
    }
  }
}

// Export para uso global
window.TableroCSVExporter = TableroCSVExporter;
