/** Chunk preview: heading_path breadcrumb, page, char count, body;
 * OCR low-confidence lines highlighted yellow; in-slice search with hit count. */
import { useMemo, useState } from 'react';
import { Input } from 'tdesign-react';
import type { Slice } from './types';
import { OCR_THRESHOLD } from './mock';

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function Highlight({ text, kw }: { text: string; kw: string }) {
  if (!kw) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRe(kw)})`, 'gi'));
  return <>{parts.map((p, i) =>
    p.toLowerCase() === kw.toLowerCase()
      ? <mark key={i} data-testid="search-hit">{p}</mark>
      : <span key={i}>{p}</span>)}</>;
}

export interface SlicePreviewProps { slices: Slice[]; initialQuery?: string }

export function SlicePreview({ slices, initialQuery = '' }: SlicePreviewProps) {
  const [kw, setKw] = useState(initialQuery);
  const q = kw.trim();
  const matched = useMemo(
    () => (q ? slices.filter((s) => s.content.includes(q)) : slices),
    [slices, q],
  );

  return (
    <section data-testid="slice-preview" aria-label="切片预览">
      <h3>切片预览</h3>
      <Input data-testid="search-input" value={kw}
        onChange={(v) => setKw(String(v))} placeholder="在切片内搜索" />
      <div data-testid="search-hit-count">命中 {matched.length} 个切片</div>

      {matched.length === 0 && <div data-testid="slice-empty">无匹配切片</div>}

      {matched.map((s) => (
        <article key={s.id} className="slice-card" data-testid={`slice-card-${s.id}`}>
          <nav data-testid={`breadcrumb-${s.id}`} className="breadcrumb">
            {s.headingPath.join(' / ')}
          </nav>
          <div className="slice-meta">
            第 {s.page} 页 · {s.charCount} 字
          </div>
          <div data-testid={`slice-content-${s.id}`} className="slice-body">
            {s.ocrLines.map((line, i) => {
              const low = line.confidence < OCR_THRESHOLD;
              return low
                ? <mark key={i} data-testid={`ocr-line-${s.id}-${i}`} className="ocr-low-conf">
                    <Highlight text={line.text} kw={q} />
                  </mark>
                : <span key={i} data-testid={`ocr-line-${s.id}-${i}`} className="ocr-normal">
                    <Highlight text={line.text} kw={q} />
                  </span>;
            })}
          </div>
        </article>
      ))}
    </section>
  );
}
