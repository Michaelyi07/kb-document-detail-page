/** Domain types for the knowledge-document detail page (fictional data only). */
export type Scope = 'public' | 'internal' | 'private';
export type ReviewStatus = 'confirmed' | 'needs_update' | 'offline';
export type IngestStatus = 'done' | 'processing' | 'failed';

export interface DocMeta {
  id: string;
  owner: string;
  scope: Scope;
  effectiveFrom: string;
  effectiveTo: string;
  reviewCycleDays: number;
}

export interface OcrLine {
  text: string;
  confidence: number;
}

export interface Slice {
  id: string;
  headingPath: string[];
  page: number;
  charCount: number;
  content: string;
  ocrLines: OcrLine[];
}

export interface Version {
  version: number;
  uploader: string;
  uploadedAt: string;
  sliceCount: number;
  ingestStatus: IngestStatus;
  fileUrl: string;
  fileName: string;
}
