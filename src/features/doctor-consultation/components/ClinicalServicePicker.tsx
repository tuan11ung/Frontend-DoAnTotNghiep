'use client';

import { Search, X } from 'lucide-react';
import { ClinicalServicePopover } from './ClinicalServicePopover';
import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { DropdownOption } from '@/src/shared/components/DropdownOptions';
import type { TechnicianMedicalService } from '@/src/features/technician-queue/technician-api.types';
import { consultationApi, type ClinicalServiceCursorResponse } from '../api/consultation-api';

interface ClinicalServicePickerProps {
  categoryId: string;
  selectedIds: number[];
  disabled: boolean;
  onSelect: (service: TechnicianMedicalService) => void;
  /** Optional control rendered beside the search box, above the full-width results panel. */
  filter?: ReactNode;
}

export function ClinicalServicePicker({ categoryId, selectedIds, disabled, onSelect, filter }: ClinicalServicePickerProps) {
  const id = useId();
  const container = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [query, setQuery] = useState('');
  const searchTerm = keyword.trim();

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  useEffect(() => {
    if (query === searchTerm) return;
    const timer = setTimeout(() => setQuery(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm, query]);

  return <div ref={container} className="relative min-w-0" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }} onKeyDown={event => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape' && open) {
      event.preventDefault(); event.stopPropagation(); input.current?.focus({ preventScroll: true }); setOpen(false);
    }
    if (event.key === 'ArrowDown' && event.target === input.current) {
      event.preventDefault();
      if (!open) setOpen(true);
      else results.current?.querySelector<HTMLButtonElement>('button[data-service-option]:not(:disabled)')?.focus({ preventScroll: true });
    }
  }}>
    <div className="grid gap-3 sm:grid-cols-12">
    <div className="min-w-0 sm:col-span-7">
    <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">Tìm dịch vụ</label>
    <div className="relative">
      <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
      <input id={id} ref={input} role="combobox" type="search" autoComplete="off" maxLength={255} value={keyword} disabled={disabled}
        aria-expanded={open && !disabled} aria-haspopup="dialog"
        aria-controls={open && !disabled ? id + '-results' : undefined}
        placeholder="Nhập tên hoặc mã dịch vụ, ví dụ Glucose, LAB-…"
        onFocus={() => setOpen(true)} onClick={() => setOpen(true)}
        onChange={event => { setKeyword(event.target.value); setOpen(true); }}
        onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.preventDefault(); }}
        className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-11 text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-tint disabled:bg-slate-100 [&::-webkit-search-cancel-button]:appearance-none" />
      {keyword && <button type="button" disabled={disabled} aria-label="Xóa từ khóa tìm dịch vụ"
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
        onClick={() => { setKeyword(''); setQuery(''); input.current?.focus({ preventScroll: true }); setOpen(true); }}>
        <X aria-hidden="true" className="size-4" />
      </button>}
    </div>
    </div>
    {filter && <div className="min-w-0 sm:col-span-5">{filter}</div>}
    </div>
    <div className="mt-3 h-[20rem]">
      {open && !disabled ? (query !== searchTerm
        ? <ClinicalServicePopover inline anchorRef={input} id={id + '-results'} role="dialog" aria-label="Kết quả tìm dịch vụ CLS" aria-busy="true">
          <p role="status" className="flex h-full items-center justify-center text-sm text-ink-muted">Đang tìm dịch vụ…</p>
        </ClinicalServicePopover>
        : <ClinicalServiceResults key={JSON.stringify([query, categoryId])} query={query} categoryId={categoryId}
          selectedIds={selectedIds} rootRef={results} anchorRef={input} id={id + '-results'}
          onSelect={service => { onSelect(service); input.current?.focus({ preventScroll: true }); }} />)
        : <p className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-sm text-ink-muted">Nhập tên hoặc mã dịch vụ để tìm, kết quả hiển thị ở đây</p>}
    </div>
  </div>;
}

function ClinicalServiceResults({ query, categoryId, selectedIds, rootRef, anchorRef, id, onSelect }: {
  query: string; categoryId: string; selectedIds: number[]; rootRef: RefObject<HTMLDivElement | null>;
  anchorRef: RefObject<HTMLInputElement | null>;
  id: string; onSelect: (service: TechnicianMedicalService) => void;
}) {
  const [catalogue, setCatalogue] = useState<ClinicalServiceCursorResponse | null>(null);
  const [afterId, setAfterId] = useState<number>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.resolve().then(async () => {
      if (controller.signal.aborted) return;
      setLoading(true); setError('');
      try {
        const data = await consultationApi.servicesCursor(query, afterId, controller.signal, categoryId ? Number(categoryId) : undefined);
        if (controller.signal.aborted) return;
        if (!Array.isArray(data.content) || typeof data.hasMore !== 'boolean'
            || data.hasMore && (!Number.isSafeInteger(data.nextCursor) || (data.nextCursor ?? 0) <= (afterId ?? 0)
              || data.nextCursor !== data.content.at(-1)?.id)) {
          throw new Error('Không thể tải tiếp dịch vụ. Vui lòng tìm kiếm lại.');
        }
        setCatalogue(previous => ({ ...data, content: afterId == null ? data.content
          : Array.from(new Map([...(previous?.content ?? []), ...data.content].map(service => [service.id, service])).values()) }));
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Không thể tải dịch vụ CLS.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    });
    return () => controller.abort();
  }, [query, categoryId, afterId, retry]);

  const loadMore = useCallback(() => {
    if (loading || error || !catalogue?.hasMore || catalogue.nextCursor == null) return;
    setLoading(true); setAfterId(catalogue.nextCursor);
  }, [loading, error, catalogue]);

  useEffect(() => {
    if (loading || error || !catalogue?.hasMore || !rootRef.current || !sentinel.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) loadMore();
    }, { root: rootRef.current, rootMargin: '0px 0px 100px 0px' });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [loading, error, catalogue?.hasMore, loadMore, rootRef]);

  return <ClinicalServicePopover inline ref={rootRef} anchorRef={anchorRef} id={id} role="dialog"
    aria-label="Kết quả tìm dịch vụ CLS" aria-busy={loading}>
    <ul className="divide-y divide-slate-100">{catalogue?.content.map(service => {
      const selected = selectedIds.includes(service.id);
      return <li key={service.id}><DropdownOption data-service-option label={service.name} description={service.code}
        selected={selected} status={selected ? 'Đã chọn trong đợt này' : undefined}
        disabled={selected || selectedIds.length >= 100} onClick={() => onSelect(service)} /></li>;
    })}</ul>
    {!loading && !error && !catalogue?.content.length && <p role="status" className="p-4 text-sm text-slate-500">Không có dịch vụ phù hợp. Hãy đổi nhóm hoặc từ khóa.</p>}
    {error && <div className="space-y-2 p-4 text-sm"><p role="alert" className="text-rose-700">{error}</p>
      <button type="button" onClick={() => setRetry(value => value + 1)} className="font-semibold text-primary">Thử lại</button>
    </div>}
    <div ref={sentinel} className="p-3 text-center text-xs text-slate-500">
      {loading ? <p role="status">{catalogue?.content.length ? 'Đang tải thêm dịch vụ…' : 'Đang tìm dịch vụ…'}</p>
        : catalogue?.hasMore && !error ? <button type="button" className="font-semibold text-primary" onClick={loadMore}>Tải thêm dịch vụ</button>
          : !!catalogue?.content.length && !error && `Đã hiển thị ${catalogue.content.length} dịch vụ`}
    </div>
  </ClinicalServicePopover>;
}
