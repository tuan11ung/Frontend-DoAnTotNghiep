'use client';

import { useState, type ReactNode } from 'react';
import { ClinicalMediaPreview } from '@/src/shared/components/ClinicalMediaPreview';
import Image from 'next/image';
import { EncounterImageDialog, type EncounterImageLoader } from './EncounterImageDialog';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { ClinicalService, ResultEncounter, ResultPatient } from '../models/types/patient-results.types';
import { formatResultDate } from '../utils/result-format';
import { resultPanel, resultSecondary, resultSectionTitle } from './patient-result-styles';

type ResultViewerProps = {
  service: ClinicalService;
  encounter: ResultEncounter;
  patient: ResultPatient;
  backHref: string;
  loadImage?: EncounterImageLoader;
  imageHeader?: ReactNode;
  orderDates?: { ordered: string; completed?: string | null };
};

export function ServiceResultViewer({ service, encounter, patient, backHref, orderDates, loadImage, imageHeader }: ResultViewerProps) {
  const [imageId, setImageId] = useState<string | null>(null);
  const report = service.status === 'RESULT_READY' ? service.report : undefined;

  const issuedAt = encounter.source === 'api' ? orderDates?.completed : report?.issuedAt;
  const metadata = [
    [encounter.source === 'api' ? 'Mã dịch vụ' : 'Mã phiếu', report?.code],
    ['Ngày chỉ định', orderDates?.ordered && formatResultDate(orderDates.ordered)],
    ['Ngày có kết quả', issuedAt && formatResultDate(issuedAt)],
    ['Cơ sở của lần khám', encounter.facilityName],
    ['Nơi thực hiện', service.location === 'Chưa phân phòng' ? undefined : service.location],
  ];
  const hasContents = report && (report.description || report.conclusion || report.rows.length);

  return <section data-shared-service-result aria-labelledby="result-viewer-title" className={resultPanel}>
    <header className="space-y-3 p-4 sm:px-6">
      <Link href={backHref} className={resultSecondary}>
        <ArrowLeft aria-hidden="true" className="size-4" /> Về danh sách dịch vụ
      </Link>
      <h2 id="result-viewer-title" className={`${resultSectionTitle} wrap-anywhere`}>{service.name}</h2>
      {report && <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
        {metadata.map(([label, value]) => <div key={label} className="min-w-0">
          <dt className="text-slate-600">{label}</dt>
          <dd className="mt-0.5 wrap-anywhere font-medium text-slate-900">{value || 'Chưa được cung cấp'}</dd>
        </div>)}
      </dl>}
    </header>
    {!report ? <p role="status" className="border-t border-slate-200 p-4 text-sm text-slate-600 sm:px-6">Chưa có phiếu kết quả được cung cấp cho dịch vụ này.</p> : <>
      <article data-result-document={report.code} className="border-t border-slate-200 p-4 text-sm leading-6 text-slate-800 sm:px-6">
        <div className="mb-4 border-b border-slate-200 pb-3">
          <h3 className="font-bold text-slate-900">Nội dung kết quả</h3>
          <p className="mt-1 wrap-anywhere text-slate-600">Người khám · {patient.name}</p>
        </div>
        {hasContents ? <div className="space-y-4">
          {report.description && <div><h4 className="font-semibold">Mô tả</h4><p className="wrap-anywhere whitespace-pre-wrap">{report.description}</p></div>}
          {report.conclusion && <div><h4 className="font-semibold">Kết luận</h4><p className="wrap-anywhere whitespace-pre-wrap">{report.conclusion}</p></div>}
          {report.rows.length > 0 && <div role="region" aria-label="Bảng chỉ số xét nghiệm" tabIndex={0}
            className="overflow-x-auto rounded-lg border border-slate-200 focus-visible:outline-2 focus-visible:outline-primary-pressed">
            <ReportValuesTable rows={report.rows} />
          </div>}
        </div> : <p className="text-slate-600">Cơ sở chưa cung cấp mô tả, kết luận hoặc bảng chỉ số.</p>}
      </article>
      {(!!report.files?.length || !!report.images?.length) && <section aria-labelledby="result-attachments" className="space-y-3 border-t border-slate-200 p-4 sm:px-6">
        <h3 id="result-attachments" className="font-bold text-slate-900">Tài liệu đính kèm</h3>
        {report.files?.map(file => <ClinicalMediaPreview key={file.id} media={file} zoomable />)}
        {!!report.images?.length && <div className="grid gap-3 sm:grid-cols-2">
          {report.images.map(image => <div key={image.id} className="min-w-0 rounded-lg border border-slate-200">
            <button type="button" aria-label={`Mở ảnh ${image.title}`} onClick={() => setImageId(image.id)}
              className="block w-full overflow-hidden rounded-t-lg text-left focus-visible:outline-2 focus-visible:outline-primary-pressed">
              <Image unoptimized src={image.src} width={1000} height={800} alt={image.title} className="max-h-80 w-full bg-slate-50 object-contain" />
              <span className="block wrap-anywhere bg-white px-3 py-2 text-sm font-semibold text-primary">{image.title} · Phóng to</span>
            </button>
            <a href={image.src} target="_blank" rel="noreferrer" className="mx-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
              Mở ảnh gốc<span className="sr-only"> {image.title}</span>
            </a>
          </div>)}
        </div>}
      </section>}
      {imageId && !!report.images?.length && <EncounterImageDialog images={report.images} initialId={imageId} onClose={() => setImageId(null)} loadImage={loadImage} header={imageHeader} />}
    </>}
  </section>;
}

function ReportValuesTable({ rows }: { rows: NonNullable<ClinicalService['report']>['rows'] }) {
  return <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
    <caption className="sr-only">Bảng kết quả cận lâm sàng</caption>
    <thead><tr className="bg-tint">{['STT', 'Tên chỉ số', 'Kết quả', 'Đơn vị', 'Tham chiếu'].map(label => (
      <th key={label} scope="col" className="border-b border-slate-200 p-2.5 font-bold">{label}</th>
    ))}</tr></thead>
    <tbody>{rows.map((row, index) => <tr key={`${row.name}:${index}`}>
      <td className="border-b border-slate-200 p-2.5">{index + 1}</td>
      <th scope="row" className="border-b border-slate-200 p-2.5 font-medium">{row.name}</th>
      <td className="border-b border-slate-200 p-2.5 font-semibold">{row.value?.trim() || '-'}</td>
      <td className="border-b border-slate-200 p-2.5">{row.unit?.trim() || '-'}</td>
      <td className="border-b border-slate-200 p-2.5">{row.reference?.trim() || '-'}</td>
    </tr>)}</tbody>
  </table>;
}
