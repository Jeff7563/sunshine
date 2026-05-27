# Report Builder

Current route setup:
- /report-builder -> free canvas designer (Konva + Zustand)
- Vendor page remains optional in source for evaluation

This module provides:
- Canvas editor with drag/drop, resize, rotate
- Layer controls (show/hide, lock, order)
- Selection and property editing
- JSON schema export/import
- Undo/redo in Zustand store

## Route

`/report-builder`

## Main files

- `types/schema.ts`: report schema definitions
- `store/useReportBuilderStore.ts`: editor state + actions
- `components/ReportBuilderCanvas.tsx`: Konva canvas renderer
- `pages/ReportBuilderPage.tsx`: free editor layout with toolbar, layers, properties
- `pages/VendorReportDesignerPage.tsx`: optional vendor designer integration
