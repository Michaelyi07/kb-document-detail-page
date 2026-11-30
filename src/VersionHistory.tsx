/** Version history table + original-file download, with re-ingest button. */
import { Button, Tag } from 'tdesign-react';
import type { IngestStatus, Version } from './types';
import { downloadUrl, reingest } from './mockApi';

const INGEST_LABEL: Record<IngestStatus, string> = {
  done: '入库完成',
  processing: '入库中',
  failed: '入库失败',
};

export interface VersionHistoryProps {
  docId: string;
  versions: Version[];
  onReingest?: (version: number, status: IngestStatus) => void;
}

export function VersionHistory({ docId, versions, onReingest }: VersionHistoryProps) {
  const handleReingest = async (v: Version) => {
    const result = await reingest(`${docId}-v${v.version}`);
    onReingest?.(v.version, result.ingestStatus);
  };

  return (
    <section data-testid="version-history" aria-label="版本历史">
      <h3>版本历史</h3>
      <table className="version-table">
        <thead>
          <tr><th>版本号</th><th>上传人</th><th>上传时间</th><th>切片数</th><th>入库状态</th><th>原文件</th><th>操作</th></tr>
        </thead>
        <tbody>
          {versions.map((v) => (
            <tr key={v.version} data-testid={`version-row-${v.version}`}>
              <td data-testid={`version-no-${v.version}`}>v{v.version}</td>
              <td>{v.uploader}</td>
              <td>{v.uploadedAt}</td>
              <td data-testid={`version-slices-${v.version}`}>{v.sliceCount}</td>
              <td>
                <Tag data-testid={`ingest-status-${v.version}`} theme={v.ingestStatus === 'done' ? 'success' : v.ingestStatus === 'failed' ? 'danger' : 'warning'}>
                  {INGEST_LABEL[v.ingestStatus]}
                </Tag>
              </td>
              <td>
                <a data-testid={`download-${v.version}`} href={downloadUrl(v.fileUrl)} download={v.fileName}>
                  下载原文件
                </a>
              </td>
              <td>
                <Button size="small" data-testid={`reingest-${v.version}`} onClick={() => handleReingest(v)}>
                  重新入库
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
