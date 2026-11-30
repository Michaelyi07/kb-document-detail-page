/** Review actions: 确认 / 需更新 / 下线; offline requires a reason.
 * The submit button is disabled while offline reason is blank — the
 * submission literally cannot happen (acceptance criterion 3). */
import { useState } from 'react';
import { Button, Dialog, Input, Radio, Tag } from 'tdesign-react';
import type { ReviewStatus } from './types';
import { submitReview } from './mockApi';

const STATUS_LABEL: Record<ReviewStatus, string> = {
  confirmed: '确认',
  needs_update: '需更新',
  offline: '下线',
};

export interface ReviewBarProps {
  docId: string;
  onSubmit?: (status: ReviewStatus, reason?: string) => void;
  initialStatus?: ReviewStatus;
}

export function ReviewBar({ docId, onSubmit, initialStatus = 'confirmed' }: ReviewBarProps) {
  const [status, setStatus] = useState<ReviewStatus>(initialStatus);
  const [reason, setReason] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [committed, setCommitted] = useState<ReviewStatus | null>(null);
  // Mechanism: blank offline reason => disabled => no submit possible.
  const canSubmit = status !== 'offline' || reason.trim().length > 0;

  const doSubmit = async () => {
    if (!canSubmit) return;
    const r = await submitReview(docId, status, reason.trim() || undefined);
    setCommitted(r.status);
    onSubmit?.(r.status, r.reason);
    setConfirmOpen(false);
  };

  return (
    <section data-testid="review-bar" aria-label="复审操作">
      <h3>复审</h3>
      <Radio.Group data-testid="review-status" value={status}
        onChange={(v) => { setStatus(v as ReviewStatus); setCommitted(null); }}>
        <Radio value="confirmed">确认</Radio>
        <Radio value="needs_update">需更新</Radio>
        <Radio value="offline">下线</Radio>
      </Radio.Group>

      {status === 'offline' && (
        <Input data-testid="review-reason" value={reason}
          onChange={(v) => setReason(String(v))} placeholder="下线原因（必填）" />
      )}

      <Button data-testid="review-submit" disabled={!canSubmit}
        onClick={() => setConfirmOpen(true)}>
        提交复审
      </Button>

      {committed && <Tag data-testid="review-result" theme="success">{STATUS_LABEL[committed]}</Tag>}

      <Dialog
        data-testid="review-dialog"
        visible={confirmOpen}
        header="确认复审结果"
        confirmBtn="确认提交"
        cancelBtn="返回修改"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={doSubmit}
      >
        <p>复审结论：<strong data-testid="review-dialog-status">{STATUS_LABEL[status]}</strong></p>
        {status === 'offline' && <p data-testid="review-dialog-reason">下线原因：{reason}</p>}
      </Dialog>
    </section>
  );
}
