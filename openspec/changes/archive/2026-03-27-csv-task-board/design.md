# Design: CSV Task Board Persistence

## Technical Approach

Extend existing module architecture with two new modules: `TableroCSVExporter` (serialize to CSV) and `TableroCSVImporter` (parse to Tablero state). Follow the established `CSVImporter` pattern from `js/csv-import.js`. Fix the orphaned devId bug by subscribing TableroManager to participant removal events.

## Architecture Decisions

### Decision 1: CSV Format for Full Session Export

**Choice**: Two-file export model
- `participantes.csv`: columns `nombre,emoji`
- `tablero.csv`: columns `devId,texto,completada`

**Alternatives**: Single file with combined data (rejected — harder to edit manually)

**Rationale**: Separation allows users to edit participants separately. Matches existing participant CSV format (line 1 header, data rows). Simpler to implement and validate.

### Decision 2: CSV Format for Tasks-Only Import

**Choice**: Same `devId,texto,completada` format as export
- First row is header
- Empty devId or unrecognized devId → skip row with console warning

**Rationale**: Consistent format. Easy to validate. Users can create tasks without exporting first.

### Decision 3: Dev ID Handling During Import

**Choice**: Match by `devId` (not by name)
- Export preserves existing IDs
- Import uses IDs as-is
- Orphan cleanup handles removed participants

**Alternatives**:
- Match by name (rejected — ambiguous with duplicates)
- Generate new IDs always (rejected — breaks reference integrity)

**Rationale**: `devId` is the canonical key in Tablero state (`{ devId: [tasks] }`). Participants have separate IDs in `participantes[]`. Keeping IDs stable maintains task-to-dev relationship.

### Decision 4: UI Controls Location

**Choice**: Inside `tablero-section`, after the `tablero-grid` div, before closing tag

**Layout**:
```
<div class="tablero-actions">
  <button class="btn btn-secondary" id="btn-export-tablero">📤 Exportar</button>
  <label class="csv-import-label">
    <input type="file" id="tablero-csv-input" accept=".csv">
    <span class="btn btn-secondary">📥 Importar</span>
  </label>
</div>
```

**Rationale**: Keeps related actions co-located. Follows same pattern as participantes section (file input hidden, styled label visible).

### Decision 5: New Storage Keys

**Choice**: No new storage keys needed
- Tablero state already in `state.tablero` (key `tablero` in `ruleta-daily-state`)
- Export is file-based, not storage-based
- Import updates existing Tablero state via `TableroManager.setTablero()`

**Rationale**: Existing storage structure is sufficient. Adding keys would require versioning migration.

### Decision 6: Event Additions for Import/Export Lifecycle

**Choice**: Add new events to `APP_EVENTS`:

```javascript
// Tablero Export
TABLERO_EXPORT_SUCCESS: 'tablero:export:success',
TABLERO_EXPORT_ERROR: 'tablero:export:error',

// Tablero Import  
TABLERO_IMPORT_SUCCESS: 'tablero:import:success',
TABLERO_IMPORT_ERROR: 'tablero:import:error',
TABLERO_IMPORT_PARTS_SKIPPED: 'tablero:import:parts-skipped'
```

**Rationale**: Consistent with existing `CSV_IMPORTED`/`CSV_ERROR` pattern. Allows UI feedback and analytics.

## Data Flow

```
[User clicks Export]
       │
       ▼
TableroManager.getTablero() ──→ TableroCSVExporter.serialize() ──→ File Download
       │                                                         (tablero.csv)
       │
[User selects CSV]
       │
       ▼
TableroCSVImporter.parse() ──→ Validate columns ──→ TableroManager.setTablero()
       │                              │
       │                      [Invalid] → dispatch TABLERO_IMPORT_ERROR
       │
[Valid] ──→ dispatch TABLERO_IMPORT_SUCCESS ──→ TableroManager.render()
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `js/tablero-csv.js` | Create | TableroCSVExporter + TableroCSVImporter classes |
| `js/tablero.js` | Modify | Add `setTablero()`, subscribe to participant removal |
| `js/constants.js` | Modify | Add new APP_EVENTS for export/import lifecycle |
| `index.html` | Modify | Add export button + file input in tablero-section |
| `css/styles.css` | Modify | Add `.tablero-actions` styles, button spacing |

## Module Design

### TableroCSVExporter

```javascript
class TableroCSVExporter {
  serialize(tablero) // {devId: [tasks]} → CSV string
  download(tablero, filename = 'tablero.csv')
}
```

### TableroCSVImporter

```javascript
class TableroCSVImporter {
  parse(csvContent) // CSV → {devId: [tasks]}
  validate(data) // Returns {valid: boolean, errors: string[]}
}
```

## Orphan Bug Fix

Add to `TableroManager.init()`:

```javascript
window.addEventListener(APP_EVENTS.PARTICIPANT_REMOVED, (e) => {
  this.eliminarDeveloper(e.detail.devId);
});
```

New event to add to constants:

```javascript
PARTICIPANT_REMOVED: 'participante:removed'
```

Dispatched from `app.removeParticipante()` or wherever participant deletion happens.

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| Unit | TableroCSVExporter.serialize() | Parse known data, verify CSV structure |
| Unit | TableroCSVImporter.parse() | Feed CSV strings, verify parsed object |
| Integration | Export → reimport round-trip | Manual: export, modify CSV, reimport, verify |
| Manual QA | Orphan cleanup | Remove participant, verify Tablero entry gone |

## Migration / Rollout

No migration required. Existing LocalStorage format remains unchanged. CSV is additive functionality.

## Open Questions

- [x] DevId matching strategy resolved: match by ID
- [ ] Should export include participant names for readability? (Decision: No, keep simple — ID is reference)
- [ ] Handle duplicate devIds in imported CSV? (Decision: Last task wins, log warning)
