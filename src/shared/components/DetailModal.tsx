'use client';

import { useId, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Modal } from './Modal';

export interface DetailModalProps {
  title: string;
  badge?: ReactNode;
  open?: boolean;
  onClose: () => void;
  onAfterClose?: () => void;
  panelClassName?: string;
  flush?: boolean;
  children: ReactNode;
}

/** Common dialog shell. Domain screens own data, actions and loading states. */
export function DetailModal({
  title, badge, open = true, onClose, onAfterClose, panelClassName = '', flush = false, children,
}: DetailModalProps) {
  return (
    <Modal open={open} onClose={onClose} onAfterClose={onAfterClose} aria-label={title}
      panelClassName={`record-detail-modal max-h-[90svh] max-w-4xl text-slate-800 ${panelClassName}`}>
      <header data-detail-header className="flex shrink-0 items-center justify-between gap-4 bg-slate-800 px-5 py-4 text-white">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h2 className="text-lg font-extrabold leading-6">{title}</h2>
          {badge}
        </div>
        <button type="button" aria-label="Đóng hộp thoại" onClick={onClose}
          className="grid size-10 shrink-0 place-items-center rounded-lg text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white">
          <X aria-hidden="true" className="size-5" strokeWidth={3} />
        </button>
      </header>
      <div data-detail-body data-flush={flush || undefined} className={flush ? 'flex min-h-0 flex-1 flex-col' : 'min-h-0 overflow-y-auto overscroll-contain p-5'}>
        {children}
      </div>
    </Modal>
  );
}

export interface DetailInformationField {
  label: string;
  value?: ReactNode;
}

function DetailInformationValue({ value }: { value?: ReactNode }) {
  const missing = value == null || (typeof value === 'string' && !value.trim());
  return <dd className={`min-w-0 whitespace-pre-wrap break-words text-[length:var(--record-body-size,14px)] font-medium leading-[var(--record-body-line,24px)] [overflow-wrap:anywhere] ${missing ? 'text-slate-500' : 'text-slate-800'}`}>
    {missing ? 'Chưa cập nhật' : value}
  </dd>;
}

/** Shared label, value and spacing rules for detail dialog sections. */
export function DetailInformationSection({ title, fields, aside, description, divided = false, compact = false }: {
  title: string;
  fields: readonly DetailInformationField[];
  aside?: ReactNode;
  description?: DetailInformationField;
  divided?: boolean;
  compact?: boolean;
}) {
  const titleId = useId();
  return (
    <section data-detail-section aria-labelledby={titleId} className={`min-w-0 space-y-5 ${divided ? 'border-l border-slate-200 pl-6' : ''}`}>
      <div className={aside ? 'grid grid-cols-[minmax(0,1fr)_5.5rem] items-start gap-x-4 gap-y-5' : 'space-y-5'}>
        <h3 data-record-heading id={titleId} className="text-[length:var(--record-heading-size,16px)] font-bold leading-6 text-slate-900">{title}</h3>
        {aside && <div className="col-start-2 row-start-1 row-span-2">{aside}</div>}
        <dl data-detail-fields className={compact ? 'space-y-3' : 'space-y-5'}>
          {fields.map(field => <div key={field.label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-3">
            <dt className="text-[length:var(--record-label-size,13px)]! font-medium leading-[var(--record-body-line,24px)] text-slate-500">{field.label}</dt>
            <DetailInformationValue value={field.value} />
          </div>)}
          {description && <div className="min-w-0">
            <dt className="text-[length:var(--record-label-size,13px)]! font-medium leading-[var(--record-body-line,24px)] text-slate-500">{description.label}</dt>
            <DetailInformationValue value={description.value} />
          </div>}
        </dl>
      </div>
    </section>
  );
}
