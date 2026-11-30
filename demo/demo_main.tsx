/** Standalone demo shell for the detail page — real components, mocked API.
 * The page implements /kb/admin/documents/:id: the id is read from the URL
 * path (last segment) or the `?id=` query param, defaulting to the fictional
 * fixture id when opened as a standalone demo.
 * Query params drive deterministic screenshot states:
 *   ?scope=private   -> auto-open visibility confirm dialog
 *   ?search=会员费    -> pre-fill in-slice search
 *   ?review=offline  -> preselect offline review state (blank reason)
 */
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MetadataForm } from '../src/MetadataForm';
import { VersionHistory } from '../src/VersionHistory';
import { SlicePreview } from '../src/SlicePreview';
import { ReviewBar } from '../src/ReviewBar';
import { MOCK_DOC, MOCK_VERSIONS, MOCK_SLICES } from '../src/mock';
import type { IngestStatus, ReviewStatus, Scope, Version } from '../src/types';
import 'tdesign-react/es/style/index.css';
import '../src/styles.css';

function docIdFromLocation(): string {
  const params = new URLSearchParams(location.search);
  if (params.get('id')) return params.get('id')!;
  const seg = location.pathname.split('/').filter(Boolean);
  return seg[seg.length - 1] || MOCK_DOC.id;
}

function Shell() {
  const docId = docIdFromLocation();
  const params = new URLSearchParams(location.search);
  const [versions, setVersions] = useState<Version[]>(MOCK_VERSIONS);
  const reviewParam = params.get('review');
  const scopeParam = params.get('scope');
  const initialScope: Scope | null =
    scopeParam === 'private' || scopeParam === 'internal' || scopeParam === 'public'
      ? scopeParam as Scope : null;

  const onReingest = (version: number, status: IngestStatus) => {
    setVersions((vs) => vs.map((v) => v.version === version ? { ...v, ingestStatus: status } : v));
  };

  return (
    <div className="page">
      <h1>知识文档详情 · {docId}（虚构演示数据）</h1>
      <MetadataForm doc={{ ...MOCK_DOC, id: docId }} initialPendingScope={initialScope} />
      <VersionHistory docId={docId} versions={versions} onReingest={onReingest} />
      <SlicePreview slices={MOCK_SLICES} initialQuery={params.get('search') ?? ''} />
      <ReviewBar
        docId={docId}
        initialStatus={(reviewParam === 'offline' || reviewParam === 'needs_update') ? reviewParam as ReviewStatus : 'confirmed'}
      />
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><Shell /></StrictMode>,
);
