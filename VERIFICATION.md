# Verification record — Knowledge Document Detail Page

All output below is copied from real commands run during delivery. No
"expected output" text appears. Host-specific values are not stored in the repo.

## Environment

- OS: Windows (win32); Node v22.22.2; npm 10.9.7
- react 18.3.1 · react-dom 18.3.1 · tdesign-react 1.18.6 · vite 6.4.3 · vitest 3.2.7 · @playwright/test 1.63.0 · typescript 5.6.x
- Browser: Playwright bundled Chromium (chromium-1243), headless
- Dependencies installed locally via `npm install` from `package.json` (locked versions in `package-lock.json`)

## Commands and real output

### 1. Type check

```
$ npm run typecheck
> tsc --noEmit
TYPECHECK_OK (exit 0, no diagnostics)
```

### 2. Component tests (Vitest)

```
$ npm test
 ✓ tests/detail.test.tsx (10 tests) 1105ms
   ✓ AC1 — visibility change confirm dialog > changing scope opens dialog with affected count; cancel changes nothing  746ms

 Test Files  1 passed (1)
      Tests  10 passed (10)
   Start at  10:44:28
   Duration  42.73s (transform 10.44s, setup 603ms, collect 36.44s, tests 1.11s, environment 3.53s, prepare 306ms)
```

### 3. Production build

```
$ npm run build
vite v6.4.3 building for production...
transforming...
✓ 3902 modules transformed.
dist/index.html                   0.43 kB │ gzip:   0.29 kB
dist/assets/index-Ba--m-Kd.css  185.98 kB │ gzip:  19.38 kB
dist/assets/index-CmYj6x1r.js   490.45 kB │ gzip: 152.18 kB
✓ built in 56.93s
```

### 4. Real-browser screenshots and DOM assertions (Playwright)

```
$ npm run shots
Running 4 tests using 1 worker
[1/4] perf/shots.spec.ts:9:1 › metadata form + visibility confirm dialog with affected count
[2/4] perf/shots.spec.ts:21:1 › version history with download links
[3/4] perf/shots.spec.ts:29:1 › chunk preview: OCR low-confidence lines highlighted yellow
[4/4] perf/shots.spec.ts:38:1 › review dialog: offline requires reason (submit disabled)
  4 passed (11.9s)
```

`perf/shots.spec.ts` asserts against the real built demo in Chromium:
- confirm dialog visible with affected count text `6`;
- exactly 3 version rows and `download-2` href containing `doc-0001-v2.pdf`;
- exactly 2 `.ocr-low-conf` marks with computed `background-color: rgb(255, 243, 205)`;
- blank offline reason gives the disabled class `t-is-disabled`; after filling a reason the confirmation dialog shows `下线原因：内容已过期，需下线`.

Screenshots written to `screenshots/`:
`metadata.png`, `scope_confirm.png`, `version_history.png`, `chunk_preview.png`,
`review_confirm.png`, `review_dialog.png` (all real Chromium captures).

## Acceptance criteria — verbatim → implementation + test/screenshot

| AC (verbatim) | Implementation | Evidence |
|---|---|---|
| 1. 修改可见范围时出现二次确认弹窗并显示受影响切片数（截图） | `src/MetadataForm.tsx` controlled `pendingScope` + Dialog + `affectedSliceCount` symmetric difference (`src/mock.ts`) | Vitest `AC1` tests (dialog text `6`, cancel leaves form unchanged, confirm calls PATCH once); Playwright test 1 + `screenshots/scope_confirm.png` |
| 2. OCR 低置信度行在截图中标黄 | `src/SlicePreview.tsx` renders `.ocr-low-conf` for `confidence < VITE_OCR_LOW_CONF`; CSS background `#fff3cd` | Vitest `AC2` test (exactly 2 low-confidence lines, s1-1 and s3-1; boundary 0.75 not low); Playwright test 3 (`toHaveCSS rgb(255, 243, 205)`) + `screenshots/chunk_preview.png` |
| 3. 下线未填原因时无法提交（测试） | `src/ReviewBar.tsx` `canSubmit = status !== 'offline' || reason.trim().length > 0` gates the submit button disabled | Vitest `AC3` test (disabled with blank reason, enabled after typing); Playwright test 4 (class `t-is-disabled` before, dialog shows reason after) + `screenshots/review_confirm.png` |

Extra mechanism-level tests: pure `affectedSliceCount` (6/2/4/0), in-slice
search filtering/highlight/empty state, version download href, re-ingest status
flip, download link, breadcrumb text.
