/** Component tests against real rendered components (fireEvent, no extra deps).
 * AC1: visibility change opens confirm dialog with affected-slice count.
 * AC2: OCR low-confidence lines carry the highlight class.
 * AC3: offline review reason is mandatory (disabled submit when blank).
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MetadataForm } from '../src/MetadataForm';
import { SlicePreview } from '../src/SlicePreview';
import { ReviewBar } from '../src/ReviewBar';
import { VersionHistory } from '../src/VersionHistory';
import { affectedSliceCount, MOCK_DOC, MOCK_SLICES, MOCK_VERSIONS } from '../src/mock';
import { patchDocument } from '../src/mockApi';

vi.mock('../src/mockApi', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../src/mockApi')>();
  return { ...orig, patchDocument: vi.fn(async (d) => ({ ok: true as const, doc: d })) };
});

beforeEach(() => vi.clearAllMocks());

describe('affectedSliceCount (pure function)', () => {
  // Mock sets: public=s1..s4, internal=s1..s6, private=s5,s6 (fictional).
  // Symmetric difference counts both lost and gained visibility.
  it('public <-> private = 6 (symmetric difference)', () => {
    expect(affectedSliceCount('public', 'private')).toBe(6);
  });
  it('public <-> internal = 2; internal <-> private = 4', () => {
    expect(affectedSliceCount('public', 'internal')).toBe(2);
    expect(affectedSliceCount('internal', 'private')).toBe(4);
  });
  it('same scope = 0', () => {
    expect(affectedSliceCount('public', 'public')).toBe(0);
  });
});

/** Open the scope select in jsdom and pick the given option label. */
function changeScope(label: string) {
  const wrap = screen.getByTestId('doc-scope-select');
  fireEvent.click(wrap.querySelector('.t-select-input, .t-select')!);
  const opts = document.querySelectorAll('.t-select-option');
  const target = Array.from(opts).find((el) => el.textContent?.trim() === label);
  if (target) fireEvent.click(target);
  return target;
}

/** Type into a TDesign Input (it renders a real inner <input>). */
function typeInto(testId: string, value: string) {
  const inner = screen.getByTestId(testId).querySelector('input')!;
  fireEvent.input(inner, { target: { value } });
}

describe('AC1 — visibility change confirm dialog', () => {
  it('changing scope opens dialog with affected count; cancel changes nothing', async () => {
    render(<MetadataForm doc={MOCK_DOC} />);
    changeScope('私密');
    const dialog = await screen.findByTestId('scope-dialog');
    expect(dialog).toBeTruthy();
    expect(screen.getByTestId('affected-count').textContent?.trim()).toBe('6');
    expect(screen.getByTestId('scope-to').textContent).toBe('private');
    expect(patchDocument).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText('取消'));
    // TDesign keeps the Dialog node mounted but hidden when visible=false.
    await waitFor(() => {
      const d = screen.queryByTestId('scope-dialog');
      expect(!d || d.getAttribute('aria-hidden') === 'true' ||
             getComputedStyle(d).display === 'none' ||
             (d.className || '').includes('hidden')).toBe(true);
    });
    expect(patchDocument).not.toHaveBeenCalled();
  });

  it('confirm writes the form and calls PATCH once', async () => {
    render(<MetadataForm doc={MOCK_DOC} />);
    changeScope('私密');
    await screen.findByTestId('scope-dialog');
    fireEvent.click(screen.getByText('确认修改'));
    await waitFor(() => expect(patchDocument).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByTestId('meta-saved')).toBeTruthy());
  });
});

describe('AC2 — OCR low-confidence highlight', () => {
  it('only lines below threshold carry ocr-low-conf class', () => {
    render(<SlicePreview slices={MOCK_SLICES} />);
    const lows = document.querySelectorAll('.ocr-low-conf');
    // s1 line2 (0.60) and s3 line2 (0.71) are below 0.75; boundary equal is not low.
    expect(lows.length).toBe(2);
    expect(screen.getByTestId('ocr-line-s1-1').className).toContain('ocr-low-conf');
    expect(screen.getByTestId('ocr-line-s1-0').className).toContain('ocr-normal');
    expect(screen.getByTestId('ocr-line-s3-1').className).toContain('ocr-low-conf');
    expect(screen.getByTestId('breadcrumb-s1').textContent).toContain('会员权益手册 / 第一章 入会');
  });

  it('in-slice search filters, counts hits, highlights, and handles empty', async () => {
    render(<SlicePreview slices={MOCK_SLICES} />);
    const input = screen.getByTestId('search-input').querySelector('input')!;
    fireEvent.change(input, { target: { value: '会员费' } });
    await waitFor(() => {
      expect(screen.getByTestId('search-hit-count').textContent).toContain('命中 1 个切片');
    });
    expect(screen.queryByTestId('slice-card-s2')).toBeNull();
    expect(document.querySelectorAll('[data-testid="search-hit"]').length).toBeGreaterThan(0);

    fireEvent.change(input, { target: { value: '不存在的关键词XYZ' } });
    await waitFor(() => expect(screen.getByTestId('slice-empty')).toBeTruthy());
  });
});

describe('AC3 — offline review requires reason', () => {
  it('submit disabled when offline reason blank; enabled after typing', async () => {
    render(<ReviewBar docId="doc-0001" />);
    fireEvent.click(screen.getByText('下线'));
    expect(screen.getByTestId('review-submit').hasAttribute('disabled')).toBe(true);

    typeInto('review-reason', '内容过期');
    // Re-query: React may replace the button node on re-render.
    await waitFor(() => expect(screen.getByTestId('review-submit').hasAttribute('disabled')).toBe(false));
  });

  it('confirmed status can submit directly', () => {
    render(<ReviewBar docId="doc-0001" />);
    expect(screen.getByTestId('review-submit').hasAttribute('disabled')).toBe(false);
  });
});

describe('Version history — download + reingest', () => {
  it('renders 3 versions with download links; reingest flips status', async () => {
    const onReingest = vi.fn();
    render(<VersionHistory docId="doc-0001" versions={MOCK_VERSIONS} onReingest={onReingest} />);
    expect(document.querySelectorAll('[data-testid^="version-row-"]').length).toBe(3);
    const dl = screen.getByTestId('download-2') as HTMLAnchorElement;
    expect(dl.getAttribute('href')).toContain('doc-0001-v2.pdf');
    fireEvent.click(screen.getByTestId('reingest-3'));
    await waitFor(() => expect(onReingest).toHaveBeenCalledWith(3, 'processing'));
  });
});
