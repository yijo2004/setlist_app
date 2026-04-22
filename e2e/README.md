# E2E Test Flows (Maestro)

These flows validate high-risk user paths on a built iOS app.

## Prerequisites

- Install Maestro CLI: https://maestro.mobile.dev
- Launch app in simulator/device:
  - `npx expo run:ios` or EAS build install
- Run smoke:
  - `npm run test:e2e:smoke`
- Run full matrix:
  - `npm run test:e2e:full`

## Flow files

- `e2e/flows/smoke.yaml` - fast core journey
- `e2e/flows/full-regression.yaml` - maximal regression and edge behavior
