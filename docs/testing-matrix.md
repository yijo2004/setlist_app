# Testing Matrix

## Coverage Map

### Unit (Jest)

- Store lifecycle:
  - create/delete/remake setlists
  - duplicate and rename behavior
  - reorder boundaries and invalid no-op
  - deleting songs from many setlists
  - rapid create/delete loops
- Import/share services:
  - uri normalization
  - mime/filename/uri PDF detection
  - duplicate logic (uri + filename)
  - bulk mixed imports
  - Expo Go vs standalone share availability

### Integration (RTL)

- Library screen:
  - import via picker
  - duplicate import alert
  - search by filename
  - open PDF navigation
- Setlists screen:
  - create + immediate navigation to edit
  - filter setlists
  - combined open success and empty-set alerts
- Setlist detail:
  - not-found fallback
  - add from library
  - open individual PDF
  - rename via modal

### E2E (Maestro)

- Smoke:
  - app launch, create setlist, navigate edit/back
- Full:
  - create/delete/remake setlist
  - search flow
  - clear-all settings flow

## Commands

- CI gate (unit + integration):
  - `npm run test:ci`
- E2E smoke:
  - `npm run test:e2e:smoke`
- E2E full:
  - `npm run test:e2e:full`
- Composite:
  - `npm run test:all`

## Release Smoke Checklist

- Create setlist and verify immediate transition to edit screen.
- Return to setlists and verify keyboard is dismissed.
- Open combined PDF and return; verify swipe delete still works.
- Clear all data and verify all tabs show empty-safe states.

## Known Environment Notes

- Expo Go cannot validate native share-extension entrypoint.
- iOS simulator is valid for most E2E behavior but final share intent should be validated on physical device.
- Maestro flows rely on visible text labels; rename labels with caution.

## Future Feature Test Rule

For each new feature, add:

1. At least one unit test for core logic.
2. One integration test for screen behavior.
3. One E2E smoke step if it changes a top-level user flow.
