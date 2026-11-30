# Knowledge Document Detail Page

React + TypeScript + TDesign single page at `/kb/admin/documents/:id` with four
zones: metadata form, version history, chunk preview and review actions.
All data is fictional; no real person, organization or customer name appears.

## Zones and behaviour

- **Metadata form** — owner, visibility scope, effective/expiry dates, review
  cycle. Changing the scope opens a controlled confirmation dialog showing the
  number of affected slices (symmetric difference of the two scope's visible
  slice sets). Cancel leaves the form unchanged; only confirm writes the form
  and issues the PATCH.
- **Version history** — version number, uploader, time, chunk count, ingestion
  status and a per-row original-file download link. "重新入库" flips the
  version's ingestion status to `processing`.
- **Chunk preview** — heading_path breadcrumb, page number, character count,
  body text; OCR low-confidence lines (`confidence < VITE_OCR_LOW_CONF`, default
  0.75) are highlighted yellow via the `.ocr-low-conf` class. In-slice search
  filters chunks, shows the hit count and highlights occurrences (regex-escaped,
  case-insensitive), with an empty state.
- **Review actions** — 确认 / 需更新 / 下线. Offline requires a reason: the
  submit button is disabled until a non-blank reason is entered. Submission
  opens a confirmation dialog and updates the review result.

## Environment / configuration (env-only)

`VITE_OCR_LOW_CONF` overrides the OCR threshold (default 0.75). No credential
or host value is stored in the repository.

## Run

```sh
npm install
npm run dev            # development server
npm run build          # production build into dist/
npm run preview        # serve the built demo
```

The standalone demo is `demo/demo_main.tsx` (real components, mocked API).
Query params drive deterministic screenshot states:
`?scope=private` (scope confirm), `?search=<term>` (prefilled search),
`?review=offline` (offline state preselected).

## Test

```sh
npm run typecheck      # tsc --noEmit
npm test               # vitest run — 10 component tests
npm run build
npm run shots          # Playwright on real Chromium — 4 screenshot/assertion tests
```

`perf/shots.spec.ts` runs against the built demo (`vite preview`) in a real
Chromium and writes screenshots to `screenshots/`. See `VERIFICATION.md` for
real command output, versions and the AC-to-test mapping.

## Integration points (stubs to replace, in `src/mockApi.ts`)

| Stub | Replace with |
|---|---|
| `patchDocument` | PATCH /api/kb/admin/documents/{id} (S2-WB workbench framework) |
| `reingest` | POST /api/kb/admin/documents/{id}/reingest |
| `submitReview` | POST /api/kb/admin/documents/{id}/review |
| `MOCK_SCOPE_SLICES`, `MOCK_SLICES`, `MOCK_VERSIONS` (`src/mock.ts`) | document/chunk API responses from the KB metadata order |

## Files

- `src/types.ts` — domain types
- `src/mock.ts` — fictional fixtures + `affectedSliceCount` pure function + OCR threshold
- `src/mockApi.ts` — stubbed API with README swap points
- `src/MetadataForm.tsx`, `src/VersionHistory.tsx`, `src/SlicePreview.tsx`, `src/ReviewBar.tsx`
- `src/styles.css` — `.ocr-low-conf` highlight class
- `demo/demo_main.tsx` — standalone demo shell
- `tests/detail.test.tsx` — 10 Vitest component tests
- `perf/shots.spec.ts`, `perf/playwright.config.ts` — real-browser screenshots
- `screenshots/*.png` — metadata / scope_confirm / version_history / chunk_preview / review_confirm
- `VERIFICATION.md` — real output and AC mapping
