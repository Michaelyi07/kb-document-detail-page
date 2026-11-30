/** Metadata form with visibility-scope change confirmation.
 * Changing scope opens a controlled Dialog showing affected slice count;
 * the form is NOT mutated until the user confirms (cancel leaves it unchanged).
 */
import { useState } from 'react';
import { Button, DatePicker, Dialog, Input, InputNumber, Select } from 'tdesign-react';
import type { DocMeta, Scope } from './types';
import { affectedSliceCount } from './mock';
import { patchDocument } from './mockApi';

const SCOPE_OPTIONS = [
  { label: '公开', value: 'public' },
  { label: '内部', value: 'internal' },
  { label: '私密', value: 'private' },
];

export interface MetadataFormProps {
  doc: DocMeta;
  onPatched?: (doc: DocMeta) => void;
  /** For deterministic demo/screenshot states: pre-open the confirm dialog. */
  initialPendingScope?: Scope | null;
}

export function MetadataForm({ doc, onPatched, initialPendingScope = null }: MetadataFormProps) {
  const [form, setForm] = useState<DocMeta>(doc);
  const [pendingScope, setPendingScope] = useState<Scope | null>(initialPendingScope);
  const [saved, setSaved] = useState(false);

  const openConfirm = (next: Scope) => {
    if (next === form.scope) return;
    setPendingScope(next); // only open dialog — never mutate form here
  };

  const affected = pendingScope ? affectedSliceCount(form.scope, pendingScope) : 0;

  const confirm = async () => {
    const next = pendingScope!;
    const updated = { ...form, scope: next };
    setForm(updated);                       // confirm writes the form
    await patchDocument(updated);           // confirm commits the PATCH
    onPatched?.(updated);
    setSaved(true);
    setPendingScope(null);
  };

  const set = (patch: Partial<DocMeta>) => { setSaved(false); setForm((f) => ({ ...f, ...patch })); };

  return (
    <section data-testid="metadata-form" aria-label="元数据表单">
      <h3>元数据</h3>
      <div className="meta-grid">
        <label>负责人
          <Input data-testid="meta-owner" value={form.owner}
            onChange={(v) => set({ owner: String(v) })} />
        </label>
        <label>可见范围
          <span data-testid="doc-scope-select">
            <Select value={form.scope}
              options={SCOPE_OPTIONS} onChange={(v) => openConfirm(v as Scope)} />
          </span>
        </label>
        <label>生效日期
          <DatePicker data-testid="meta-effective" value={form.effectiveFrom}
            onChange={(v) => set({ effectiveFrom: String(v) })} />
        </label>
        <label>截止日期
          <DatePicker data-testid="meta-expiry" value={form.effectiveTo}
            onChange={(v) => set({ effectiveTo: String(v) })} />
        </label>
        <label>复审周期（天）
          <InputNumber data-testid="meta-cycle" value={form.reviewCycleDays}
            onChange={(v) => set({ reviewCycleDays: Number(v) })} />
        </label>
      </div>
      {saved && <span data-testid="meta-saved">已保存</span>}

      <Dialog
        data-testid="scope-dialog"
        visible={pendingScope !== null}
        header="修改可见范围"
        confirmBtn="确认修改"
        cancelBtn="取消"
        onCancel={() => setPendingScope(null)}
        onConfirm={confirm}
      >
        <p>
          本次变更将影响 <strong data-testid="affected-count">{affected}</strong> 个切片的可见性，是否继续？
        </p>
        <p data-testid="scope-change-detail">
          由 <span data-testid="scope-from">{form.scope}</span> 变更为 <span data-testid="scope-to">{pendingScope ?? ''}</span>
        </p>
      </Dialog>
    </section>
  );
}
