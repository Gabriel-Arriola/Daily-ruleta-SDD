# Proposal: CSV Task Board Persistence

## Intent

Allow the task board to load/save sessions via CSV files, enabling teams to persist their daily standup data between sessions. Currently, Tablero data lives only in LocalStorage with no export/import capability. This change adds CSV round-trip support (export + import) and fixes an orphaned devId bug.

## Scope

### In Scope
- Create `TableroCSVExporter` to serialize Tablero state → CSV download
- Create `TableroCSVImporter` to parse CSV → Tablero state (extending existing `CSVImporter` pattern)
- Add import/export UI controls to Tablero section
- Fix bug: Tablero doesn't sync when participants are removed (orphaned devIds)
- Handle empty task list (start fresh from CSV or manual)

### Out of Scope
- CSV import for participants (already exists in `js/csv-import.js`)
- Cloud sync or server persistence
- Task history/versioning

## Approach

Extend existing module architecture. Follow the established CSVImporter pattern from `js/csv-import.js`:

1. **CSV Format**: Columns = `devId,texto,completada` (matches current Tablero structure)
2. **Export**: Serialize `{ devId: [{ id, texto, completada }] }` to CSV, trigger download
3. **Import**: Parse CSV, validate structure, merge/replace Tablero state via TableroManager
4. **Bugfix**: TableroManager subscribes to participant removal events and cleans orphaned entries

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `js/csv-import.js` | Modified | Extend CSVImporter or create TableroCSVImporter |
| `js/tablero.js` | Modified | Add export method, fix orphan sync |
| `index.html` | Modified | Add import/export buttons in Tablero section |
| `css/` | Modified | Button styles for new controls |
| `js/storage-manager.js` | Modified | Handle Tablero state versioning if schema changes |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| CSV format drift (schema changes) | Low | Include version header in CSV |
| Large task lists causing performance | Low | Lazy render or pagination |
| Merge conflict (import vs replace) | Medium | Default to replace, add merge option |

## Rollback Plan

1. Revert `js/tablero.js` and `js/csv-import.js` to previous versions
2. Remove import/export buttons from `index.html`
3. Clear affected LocalStorage key (`tablero`) — users re-enter manually
4. No database migrations needed (LocalStorage-only)

## Dependencies

- Existing `CSVImporter.parse()` utility in `js/csv-import.js`

## Success Criteria

- [ ] Export button downloads valid CSV with all Tablero data
- [ ] Import button loads CSV and populates Tablero correctly
- [ ] Empty CSV or no CSV loads Tablero with empty state (not error)
- [ ] Removing participant cleans their Tablero entries
- [ ] Existing LocalStorage format remains backward-compatible
