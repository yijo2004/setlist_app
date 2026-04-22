# iOS Share Intent Manual Checklist

## Build prerequisites

- Use a custom dev client or EAS iOS build (not Expo Go).
- Run a clean prebuild after config changes:
  - `npx expo prebuild --clean`
- Install/run on a real iOS device for final validation.

## Functional tests

- Share a single PDF from Files into the app.
  - Expected: file appears in Library as a new song.
- Share multiple PDFs in one action.
  - Expected: all valid PDFs import with a summary alert.
- Share the same PDF twice.
  - Expected: duplicate is detected and skipped.
- Share unsupported file types (txt, jpg).
  - Expected: rejected as invalid; app stays stable.
- Cold start handoff.
  - Expected: launch from share sheet imports content once.
- Warm app handoff.
  - Expected: returning to app imports shared content once.

## Regression tests in Expo Go

- App starts normally in Expo Go.
- Library import via DocumentPicker still works.
- Setlists, merge, and Settings still work.
- No runtime crashes related to share-intent module availability.

## Edge cases

- Long filenames and filenames with spaces/symbols.
- Very large PDF files.
- iCloud-hosted file that requires download on open.
- Share action cancelled before completion.
