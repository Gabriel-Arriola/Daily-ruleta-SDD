## Spec: Ruleta Daily Web

### Objetivo

Permitir a equipos de desarrollo gestionar la ronda diaria con una web simple (html, css, js) y agradable visualmente. Debe poder administrar dinámicamente los nombres de los participantes (incluyendo importación via CSV), sortear el turno de cada dev con una ruleta, mostrar un temporizador configurable y exponer un tablero sencillo de tareas asociadas a cada dev para seguimiento en tiempo real.

---

### Alcance/Scope

- Gestión dinámico de lista de participantes (agregar manual y vía import CSV).
- Ruleta visual para sorteo aleatorio (sin repeticiones en la ronda).
- Temporizador cuenta regresiva, configurable por usuario o por ronda.
- Tablero de tareas asociadas a cada dev, editable.
- Persistencia local (LocalStorage).
- Diseño intuitivo para uso en dailys presenciales/remotas.

---

### Especificación

1. **Carga de participantes**
    - UI para agregar, editar, eliminar nombres manualmente.
    - Botón "Importar CSV" para subir lista de nombres. El CSV debe aceptar una columna “nombre” (no importa el orden de los campos extra).
    - Si hay nombres duplicados, sólo se agrega uno y se muestra un aviso.
    
2. **Ruleta**
    - Botón "Sortear" visualiza animación tipo ruleta (estilo casino simple).
    - Dev ganador resaltado. No puede repetirse hasta terminar la ronda actual.
    - Botón “Siguiente” para avanzar manualmente.
    - Opción reset de ronda (todos pueden volver a salir).

3. **Temporizador**
    - Temporizador grande visible, comienza al seleccionar dev.
    - Valor por defecto configurable (ej: 120s).
    - Opción de pausar/reanudar durante la daily.
    - Sonido/alerta visual al acabar.
    - Al finalizar el tiempo de un dev, mostrar un mensaje que se termino el tiempo.

4. **Tablero de tareas**
    - Cada dev tiene un espacio/tarjeta debajo de su nombre.
    - UI simple para agregar/editar/borrar tareas por dev.
    - El tablero debe permanecer visible durante la daily.

5. **Persistencia**
    - Nombres y tareas guardados en LocalStorage.
    - Debe restaurar último estado al volver a abrir.

6. **UI/UX**
    - Diseño responsive y limpio.
    - Paleta de colores suave.
    - Accesible con teclado y mouse.
    - Todos los botones tienen etiquetas claras y tooltips donde aplique.
    - Textos y botones suficientemente grandes para leerse y clickearse en proyector.

---

### Criterios de aceptación

- Es posible agregar, editar y eliminar nombres de devs manualmente.
- Es posible importar una lista de devs desde un archivo CSV.
- No se permiten nombres duplicados; la UI notifica si intentás agregarlos.
- La ruleta no repite devs en la ronda actual hasta que todos participen.
- El temporizador se puede configurar antes de iniciar la daily.
- Al finalizar el tiempo asignado, muestra aviso sonoro/visual.
- Cada dev tiene una o más tareas asociadas, editables durante la daily.
- Todos los datos se mantienen entre sesiones (persistencia local).
- El diseño es responsivo, legible y usable en distintos tamaños de pantalla.
- El tablero de tareas de cada dev es visible y editable mientras la ruleta está en uso.
- El nombre sorteado y el tiempo restante están SIEMPRE claramente visibles.

---

### Escenarios de test (alto nivel)

**Carga e importación**
- [ ] Al importar un CSV con 10 nombres únicos, los 10 aparecen en la lista de devs.
- [ ] Al importar un CSV con nombres duplicados, sólo se agregan los únicos y se notifica duplicado.
- [ ] Al agregar manualmente 3 nombres y luego importar un CSV con 2 de esos, sólo se agregan los que no estaban.
- [ ] Si borro a un dev desde la UI, desaparece de la lista y del tablero de tareas.

**Ruleta**
- [ ] Al iniciar el sorteo, siempre elige un dev al azar de la lista activa.
- [ ] Ningún dev es sorteado dos veces antes que todos los demás hayan sido elegidos.
- [ ] Si todos ya pasaron, la ruleta se reinicia y se puede empezar una nueva ronda.

**Timer**
- [ ] Al sortear un dev, arranca el temporizador con el tiempo configurado.
- [ ] El timer puede pausarse y reanudarse.
- [ ] Al llegar a 0, el sistema notifica.
- [ ] Si cambio el tiempo en la configuración, el próximo dev usa el nuevo valor.

**Tablero de tareas**
- [ ] Puedo agregar, editar y eliminar tareas para cualquier dev.
- [ ] Las tareas editadas/persistidas aparecen al recargar la web.
- [ ] Si elimino un dev, sus tareas también se eliminan.

**Persistencia**
- [ ] Al cerrar y reabrir la web, los devs y sus tareas permanecen.
- [ ] El progreso de la ronda (devs ya sorteados) se recuerda hasta que resetee.

**UI/UX**
- [ ] Todos los botones son accesibles por teclado y mouse.
- [ ] En móvil y desktop, la lista de devs, ruleta, timer y tablero son claros y legibles.
- [ ] Tooltips y etiquetas existen en botones principales.
- [ ] Animación de la ruleta es fluida y termina resaltando el dev sorteado.

---
