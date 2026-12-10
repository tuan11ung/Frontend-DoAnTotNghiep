'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { Maximize, Minus, Plus } from 'lucide-react';

export interface ClinicalMediaFile { id?: number | string; name: string; type: 'JPEG' | 'PNG' | 'MP4' | 'PDF'; url: string; available?: boolean }

export function ClinicalMediaPreview({ media, zoomable = false }: { media: ClinicalMediaFile; zoomable?: boolean }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  if (media.available === false) return <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{media.name}: không tìm thấy tệp trong kho lưu trữ. Cần tải lại từ bản gốc.</p>;
  try { if (!['https:', 'http:'].includes(new URL(media.url).protocol)) return null; } catch { return null; }
  const label = media.type === 'PDF' ? 'PDF' : media.type === 'MP4' ? 'video' : 'ảnh';
  return <div className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-3">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="min-w-0 break-all text-sm font-semibold text-slate-800">{media.name}</span>
      <div className="flex shrink-0 gap-3 text-xs font-bold text-primary">
        <button type="button" onClick={() => setOpen(value => !value)} aria-expanded={open}>{open ? 'Ẩn tệp' : `Xem ${label}`}</button>
        {!failed && <a href={media.url} target="_blank" rel="noreferrer">Mở tab mới<span className="sr-only">: {media.name}</span></a>}
      </div>
    </div>
    {open && (failed ? <p role="alert" className="text-sm text-rose-700">Không tải được ảnh. Hãy tải lại chỉ định để lấy liên kết mới hoặc mở trong tab mới.</p>
      : zoomable && media.type !== 'MP4' ? <ZoomableMedia media={media} onError={() => setFailed(true)} />
      : media.type === 'PDF' ? <iframe src={media.url} title={`PDF: ${media.name}`} className="h-[65vh] min-h-80 w-full rounded-lg border" />
      : media.type === 'MP4' ? <video src={media.url} controls muted className="max-h-[65vh] w-full" />
        : <Image unoptimized src={media.url} alt={media.name} width={1200} height={900}
          className="max-h-[65vh] w-full rounded-lg object-contain" onError={() => setFailed(true)} />)}
  </div>;
}

const zoomButton = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-primary hover:bg-tint focus-visible:outline-2 focus-visible:outline-primary-pressed disabled:opacity-50';

function ZoomableMedia({ media, onError }: { media: ClinicalMediaFile; onError: () => void }) {
  const [zoom, setZoom] = useState(100);
  const viewport = useRef<HTMLDivElement>(null);
  const scale = zoom / 100;
  // Keep the iframe's inner viewport stable so zooming does not reload or reflow the PDF.
  const previewStyle = { width: `${100 / scale}%`, height: `${100 / scale}%`, transform: `scale(${scale})` };

  return <>
    <div role="group" aria-label={`Điều chỉnh kích thước tệp ${media.name}`} className="flex flex-wrap items-center gap-2">
      <button type="button" aria-label="Thu nhỏ tệp" disabled={zoom === 75} onClick={() => setZoom(value => Math.max(75, value - 25))} className={zoomButton}>
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <output className="min-w-10 text-center text-sm font-semibold tabular-nums text-slate-700">{zoom}%</output>
      <button type="button" aria-label="Phóng to tệp" disabled={zoom === 200} onClick={() => setZoom(value => Math.min(200, value + 25))} className={zoomButton}>
        <Plus aria-hidden="true" className="size-4" />
      </button>
      <button type="button" className={zoomButton} onClick={() => { setZoom(100); viewport.current?.scrollTo(0, 0); }}>
        <Maximize aria-hidden="true" className="size-4" /> Vừa khung
      </button>
    </div>
    <div ref={viewport} role="region" aria-label={`Bản xem trước ${media.name}`} tabIndex={0}
      className="max-h-[65vh] overflow-auto rounded-lg border border-slate-200 bg-slate-50 focus-visible:outline-2 focus-visible:outline-primary-pressed">
      <div className="relative mx-auto overflow-hidden" style={{ width: `${zoom}%`, height: `${65 * scale}vh` }}>
        {media.type === 'PDF' ? <iframe src={media.url} title={`PDF: ${media.name}`} style={previewStyle} className="absolute top-0 left-0 origin-top-left" />
          : <Image unoptimized src={media.url} alt={media.name} width={1200} height={900} onError={onError} style={previewStyle}
            className="absolute top-0 left-0 max-w-none origin-top-left object-contain" />}
      </div>
    </div>
  </>;
}
