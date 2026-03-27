# Tasks: CSV Task Board Persistence

## Phase 1: Bugfix — Orphan Task Cleanup

- [x] 1.1 Add `PARTICIPANT_REMOVED: 'participante:removed'` event to `js/constants.js`
- [x] 1.2 Dispatch `PARTICIPANT_REMOVED` event from `app.removeParticipante()` in `js/app.js`
- [x] 1.3 Add `eliminarDeveloper(devId)` method to `TableroManager` in `js/tablero.js`
- [x] 1.4 Subscribe TableroManager to `PARTICIPANT_REMOVED` in `TableroManager.init()`
- [ ] 1.5 Verify: Remove participant → their tasks auto-delete from Tablero UI

## Phase 2: TableroCSVExporter Class

- [x] 2.1 Create `js/tablero-csv-export.js` with module structure
- [x] 2.2 Implement `TableroCSVExporter.serialize(tablero)` → CSV string with `devId,texto,completada` header
- [x] 2.3 Implement `TableroCSVExporter.download(tablero, filename = 'tablero.csv')` → trigger file download
- [x] 2.4 Add export events to constants: `TABLERO_EXPORT_SUCCESS`, `TABLERO_EXPORT_ERROR`

## Phase 3: TableroCSVImporter Class

- [x] 3.1 Import and reuse `CSVImporter.parse()` from `js/csv-import.js` in `TableroCSVImporter`
- [x] 3.2 Implement `TableroCSVImporter.parse(csvContent)` → returns `{devId: [tasks]}`
- [x] 3.3 Implement `TableroCSVImporter.validate(data)` → returns `{valid, errors[]}`
- [x] 3.4 Handle missing `devId` column → reject with "Columna devId requerida"
- [x] 3.5 Handle invalid `completada` values → non-empty = true, empty = false
- [x] 3.6 Add import events to constants: `TABLERO_IMPORT_SUCCESS`, `TABLERO_IMPORT_ERROR`, `TABLERO_IMPORT_PARTS_SKIPPED`

## Phase 4: TableroManager.setTablero() Method

- [x] 4.1 Add `setTablero(data)` method to `TableroManager` that replaces state
- [x] 4.2 Update `TableroManager.render()` to use `setTablero()` for full state restore
- [x] 4.3 Add "Clear All" button support via `limpiarTablero()`

## Phase 5: UI Controls in index.html

- [x] 5.1 Add `.tablero-actions` div inside `tablero-section` after `tablero-grid`
- [x] 5.2 Add export button: `<button id="btn-export-tablero" class="btn btn-secondary">📤 Exportar</button>`
- [x] 5.3 Add import label with hidden file input: `<input type="file" id="tablero-csv-input" accept=".csv">`
- [x] 5.4 Add `.tablero-actions` CSS styles in `css/styles.css` (flex layout, gap, margin-top)

## Phase 6: Wire Up Export/Import in app.js

- [x] 6.1 Import `TableroCSVExporter` in `js/app.js`
- [x] 6.2 Add click handler for `#btn-export-tablero` → call `TableroCSVExporter.download(tableroState)`
- [x] 6.3 Import `TableroCSVImporter` in `js/app.js`
- [x] 6.4 Add change handler for `#tablero-csv-input` → parse CSV → `TableroManager.setTablero()`
- [x] 6.5 Dispatch success/error events with user feedback (console.log or toast)

## Phase 7: Testing & Verification

- [ ] 7.1 Manual: Export CSV → verify columns and data
- [ ] 7.2 Manual: Modify exported CSV → reimport → verify state restored
- [ ] 7.3 Manual: Import CSV with unknown devId → verify warning logged
- [ ] 7.4 Manual: Remove participant → verify their tasks removed from Tablero
- [ ] 7.5 Manual: Export empty Tablero → verify CSV has header only

(End of file - total 54 lines)
