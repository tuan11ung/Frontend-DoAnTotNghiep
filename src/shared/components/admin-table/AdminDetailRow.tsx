'use client';

import {type ComponentPropsWithoutRef, type ReactNode, useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {Modal} from '../Modal';
import {DetailModal} from '../DetailModal';
import {useRecordStyle} from '../RecordStyleProvider';

export type DetailField = readonly [label: string, value: ReactNode];

interface AdminDetailRowProps extends Omit<ComponentPropsWithoutRef<'tr'>, 'onClick'> {
    hoverHighlight?: boolean;
    title: string;
    fields?: readonly DetailField[];
    loadFields?: () => Promise<readonly DetailField[]>;
    onOpen?: () => void;
    disabled?: boolean;
}

/** Opt-in row activation; nested controls retain their own actions and semantics. */
export function AdminDetailRow({
                                   title,
                                   fields = [],
                                   loadFields,
                                   onOpen,
                                   disabled = false,
                                   className = '',
                                   hoverHighlight = true,
                                   children,
                                   ...props
                               }: AdminDetailRowProps) {
    const recordStyle = useRecordStyle();
    const trigger = useRef<HTMLTableRowElement>(null);
    const [open, setOpen] = useState(false);
    const [result, setResult] = useState<readonly DetailField[] | null>(null);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);
    // Capture the loader for this opening rather than refetching on parent renders.
    const loader = useRef(loadFields);
    useEffect(() => {
        if (!open || !loader.current) return;
        let active = true;
        loader.current().then(value => {
            if (active) setResult(value);
        }).catch(reason => {
            if (active) setError(reason instanceof Error ? reason.message : 'Không tải được chi tiết.');
        });
        return () => {
            active = false;
        };
    }, [open, attempt]);

    function activate() {
        if (disabled) return;
        trigger.current?.focus({preventScroll: true});
        if (onOpen) {
            onOpen();
            return;
        }
        loader.current = loadFields;
        setResult(null);
        setError('');
        setOpen(true);
    }

    const details = <div className="min-h-0 overflow-y-auto p-5">
        {loadFields && !result && !error ? <p role="status" className="mc-body text-slate-600">Đang tải chi tiết…</p> : error ?
            <div className="space-y-3 mc-body text-rose-700" role="alert"><p>{error}</p>
                <button type="button" className="rounded px-2 py-2 mc-button-text font-semibold underline focus-visible:outline-2"
                    onClick={() => { setError(''); setAttempt(value => value + 1); }}>Thử lại</button>
            </div> :
            <dl className="grid gap-4 mc-body sm:grid-cols-2">{(result ?? fields).map(([label, value]) =>
                <div key={label} className="min-w-0">
                    <dt data-mc-detail-label className="mc-form-label font-semibold text-slate-600">{label}</dt>
                    <dd data-mc-detail-value className="mt-1 whitespace-pre-wrap mc-body text-slate-900 [overflow-wrap:anywhere]">{value == null || value === '' ? '-' : value}</dd>
                </div>)}</dl>}
    </div>;
    return <>
        <tr {...props} ref={trigger} tabIndex={disabled ? undefined : 0} aria-label={title} aria-haspopup={props['aria-haspopup'] ?? 'dialog'}
            aria-disabled={disabled || undefined}
            className={`${className} ${disabled ? '' : `cursor-pointer ${hoverHighlight ? 'hover:bg-tint-border' : ''} focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-pressed`}`}
            onClick={event => {
                if ((event.target as Element).closest('button, a, input, select, textarea, label, summary, [role="button"], [role="switch"], [role="checkbox"], [contenteditable="true"], [data-row-action]')) return;
                if (window.getSelection()?.toString()) return;
                activate();
            }}
            onKeyDown={event => {
                if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
                event.preventDefault();
                activate();
            }}>{children}</tr>
        {open && createPortal(recordStyle ? <DetailModal open title={title} onClose={() => setOpen(false)} flush>{details}</DetailModal> : <Modal open aria-label={title} onClose={() => setOpen(false)} size="2xl" panelClassName="medconnect-admin-scope">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
                <h2 className="mc-dialog-title font-bold text-slate-900">{title}</h2>
                <button type="button" onClick={() => setOpen(false)}
                        className="min-h-10 shrink-0 rounded-lg px-3 mc-button-text font-semibold text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary-pressed">Đóng
                </button>
            </div>
            {details}
        </Modal>, document.body)}
    </>;
}
