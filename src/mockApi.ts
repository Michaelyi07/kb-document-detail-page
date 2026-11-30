/** Mock API for the document detail page — all side effects are stubbed.
 * Swap points (real endpoints from sibling work orders) are listed in README.
 */
import type { DocMeta, IngestStatus, ReviewStatus, Scope } from './types';

export interface PatchResult { ok: true; doc: DocMeta }

/** Stub for PATCH /api/kb/admin/documents/{id} (S2-WB integration point). */
export async function patchDocument(doc: DocMeta): Promise<PatchResult> {
  return { ok: true, doc: { ...doc } };
}

/** Stub for POST /api/kb/admin/documents/{id}/reingest. */
export async function reingest(_docId: string): Promise<{ ingestStatus: IngestStatus }> {
  return { ingestStatus: 'processing' };
}

/** Stub for POST /api/kb/admin/documents/{id}/review. */
export async function submitReview(
  _docId: string, status: ReviewStatus, reason?: string,
): Promise<{ status: ReviewStatus; reason?: string }> {
  return { status, reason };
}

/** Download stub: returns the fixture file url (asserted by tests/screenshots). */
export function downloadUrl(versionFileUrl: string): string {
  return versionFileUrl;
}

export const SCOPE_LABEL: Record<Scope, string> = {
  public: '公开',
  internal: '内部',
  private: '私密',
};
