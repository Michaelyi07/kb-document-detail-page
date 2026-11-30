/** Real-browser screenshots for the four required states, plus DOM assertions.
 * Runs against the built demo served by `vite preview` on a real Chromium.
 */
import { test, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

test.beforeAll(() => mkdirSync('screenshots', { recursive: true }));

test('metadata form + visibility confirm dialog with affected count', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('[data-testid="metadata-form"]');
  await page.screenshot({ path: 'screenshots/metadata.png', fullPage: true });

  await page.locator('[data-testid="doc-scope-select"] .t-select-input').click();
  await page.getByText('私密', { exact: true }).first().click();
  await expect(page.locator('[data-testid="scope-dialog"]')).toBeVisible();
  await expect(page.locator('[data-testid="affected-count"]')).toHaveText('6');
  await page.screenshot({ path: 'screenshots/scope_confirm.png', fullPage: true });
});

test('version history with download links', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('[data-testid="version-history"]');
  await expect(page.locator('[data-testid^="version-row-"]')).toHaveCount(3);
  await expect(page.locator('[data-testid="download-2"]')).toHaveAttribute('href', /doc-0001-v2\.pdf/);
  await page.screenshot({ path: 'screenshots/version_history.png', fullPage: true });
});

test('chunk preview: OCR low-confidence lines highlighted yellow', async ({ page }) => {
  await page.goto('/');
  await page.waitForSelector('[data-testid="slice-preview"]');
  const lows = page.locator('.ocr-low-conf');
  await expect(lows).toHaveCount(2);
  await expect(lows.first()).toHaveCSS('background-color', 'rgb(255, 243, 205)');
  await page.screenshot({ path: 'screenshots/chunk_preview.png', fullPage: true });
});

test('review dialog: offline requires reason (submit disabled)', async ({ page }) => {
  await page.goto('/?review=offline');
  await page.waitForSelector('[data-testid="review-bar"]');
  // Blank reason => disabled (TDesign <div> with t-is-disabled class).
  const clsBefore = await page.locator('[data-testid="review-submit"]').getAttribute('class');
  expect(clsBefore).toContain('t-is-disabled');

  // Probe-verified sequence: fill -> click opens the dialog.
  await page.locator('[data-testid="review-reason"] input').fill('内容已过期，需下线');
  const btn = page.locator('[data-testid="review-submit"]');
  await btn.click();
  const dialogText = await page.evaluate(() => document.body.innerText);
  expect(dialogText).toContain('确认复审结果');
  expect(dialogText).toContain('下线原因：内容已过期');
  await page.screenshot({ path: 'screenshots/review_confirm.png', fullPage: true });
  writeFileSync('screenshots/review_assertion.txt', dialogText.slice(-300), 'utf-8');
});
