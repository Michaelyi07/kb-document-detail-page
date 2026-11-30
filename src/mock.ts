/** Mock data + pure helpers. All ids/names are fabricated. API swap points in README. */
import type { DocMeta, Scope, Slice, Version } from './types';

export const MOCK_DOC: DocMeta = {
  id: 'doc-0001',
  owner: '知识管理员（虚构）',
  scope: 'public',
  effectiveFrom: '2026-01-01',
  effectiveTo: '2026-12-31',
  reviewCycleDays: 90,
};

export const MOCK_VERSIONS: Version[] = [
  { version: 3, uploader: '编辑甲（虚构）', uploadedAt: '2026-09-12 10:24', sliceCount: 18, ingestStatus: 'done', fileUrl: '/mock-files/doc-0001-v3.pdf', fileName: 'doc-0001-v3.pdf' },
  { version: 2, uploader: '编辑乙（虚构）', uploadedAt: '2026-07-03 15:08', sliceCount: 14, ingestStatus: 'done', fileUrl: '/mock-files/doc-0001-v2.pdf', fileName: 'doc-0001-v2.pdf' },
  { version: 1, uploader: '编辑甲（虚构）', uploadedAt: '2026-04-18 09:31', sliceCount: 9, ingestStatus: 'failed', fileUrl: '/mock-files/doc-0001-v1.pdf', fileName: 'doc-0001-v1.pdf' },
];

export const MOCK_SLICES: Slice[] = [
  {
    id: 's1',
    headingPath: ['会员权益手册', '第一章 入会', '1.2 会费标准'],
    page: 3,
    charCount: 86,
    content: '会员费标准为每年 1,000,000 元，签约后 15 日内付款。会费以人民币结算。',
    ocrLines: [
      { text: '会员费标准为每年 1,000,000 元，签约后 15 日内付款。', confidence: 0.97 },
      { text: '会费以人民帀结算（OCR 识别置信度低）。', confidence: 0.60 },
    ],
  },
  {
    id: 's2',
    headingPath: ['会员权益手册', '第二章 服务', '2.1 响应时限'],
    page: 7,
    charCount: 54,
    content: '一般咨询在 2 小时内响应，紧急事项 30 分钟内响应。',
    ocrLines: [
      { text: '一般咨询在 2 小时内响应，紧急事项 30 分钟内响应。', confidence: 0.95 },
    ],
  },
  {
    id: 's3',
    headingPath: ['会员权益手册', '第二章 服务', '2.3 服务期限'],
    page: 9,
    charCount: 48,
    content: '服务期限自 2026-03-01 起算，至次年同日前一日止。',
    ocrLines: [
      { text: '服务期限自 2026-03-01 起算，至次年同日前一日止。', confidence: 0.88 },
      { text: '续约需提前 30 日书面通知（低置信度）。', confidence: 0.71 },
    ],
  },
  {
    id: 's4',
    headingPath: ['会员权益手册', '第三章 附则', '3.1 解释权'],
    page: 12,
    charCount: 32,
    content: '本手册最终解释权归会员空间运营方所有。',
    ocrLines: [
      { text: '本手册最终解释权归会员空间运营方所有。', confidence: 0.99 },
    ],
  },
];

/** Slice ids visible under each scope (fictional). Used to compute the
 * affected-slice count when the visibility scope changes. */
export const MOCK_SCOPE_SLICES: Record<Scope, string[]> = {
  public: ['s1', 's2', 's3', 's4'],
  internal: ['s1', 's2', 's3', 's4', 's5', 's6'],
  private: ['s5', 's6'],
};

/** Affected slices = symmetric difference of the two scope's visible sets
 * (both "lose visibility" and "gain visibility" slices count). Pure function. */
export function affectedSliceCount(
  oldScope: Scope,
  newScope: Scope,
  sets: Record<Scope, string[]> = MOCK_SCOPE_SLICES,
): number {
  const a = new Set(sets[oldScope]);
  const b = new Set(sets[newScope]);
  const changed = [...new Set([...a, ...b])].filter((x) => !a.has(x) || !b.has(x));
  return new Set(changed).size;
}

/** OCR low-confidence threshold — overridable via Vite env (env-only config). */
export const OCR_THRESHOLD = Number(
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_OCR_LOW_CONF ?? '0.75',
);
