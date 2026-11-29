import type { TechnicianOrderDetail, TechnicianResultSave } from './technician-api.types';

export interface TechnicianResultDraft { findings: string; conclusion: string }
export function createTechnicianDraft(detail: TechnicianOrderDetail): TechnicianResultDraft {
  return { findings: detail.findings ?? '', conclusion: detail.conclusion ?? '' };
}
export function buildTechnicianResult(detail: TechnicianOrderDetail, draft: TechnicianResultDraft): TechnicianResultSave {
  const findings = draft.findings.trim(), conclusion = draft.conclusion.trim();
  if (!findings && !conclusion && !detail.media.some(media => media.available !== false)) throw new Error('Vui lòng tải ảnh/PDF hoặc nhập nhận xét kết quả trước khi lưu.');
  return { orderedServiceId: detail.order.id, findings, conclusion, values: [] };
}
export const CLS_RESULT_FILE_ACCEPT = '.png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf';
const IMAGE_LIMIT_MB = 10;
const PDF_LIMIT_MB = 20;
const BYTES_PER_MB = 1024 * 1024;
export const CLS_RESULT_FILE_LIMITS = `PNG, JPG, JPEG: tối đa ${IMAGE_LIMIT_MB} MB mỗi ảnh. PDF: tối đa ${PDF_LIMIT_MB} MB mỗi tệp.`;

export class TechnicianUploadSizeError extends Error {}

export function technicianUploadLimit(file: Pick<File, 'name'>) {
  return /\.pdf$/i.test(file.name) ? PDF_LIMIT_MB : IMAGE_LIMIT_MB;
}

export function validateTechnicianUpload(file: Pick<File, 'name' | 'type' | 'size'>) {
  const extension = file.name.match(/\.([^.]+)$/)?.[1].toLowerCase();
  const expectedType = extension === 'png' ? 'image/png' : extension === 'jpg' || extension === 'jpeg' ? 'image/jpeg'
    : extension === 'pdf' ? 'application/pdf' : null;
  const mimeType = file.type.toLowerCase() === 'image/jpg' ? 'image/jpeg' : file.type.toLowerCase();
  if (!expectedType || mimeType && mimeType !== 'application/octet-stream' && mimeType !== expectedType) {
    throw new Error('Chỉ chấp nhận ảnh PNG/JPG/JPEG hoặc tài liệu PDF đúng định dạng.');
  }
  const limit = technicianUploadLimit(file);
  if (!file.size) throw new Error('Tệp kết quả đang trống. Vui lòng chọn tệp khác.');
  if (file.size > limit * BYTES_PER_MB) throw new TechnicianUploadSizeError(`Tệp vượt quá giới hạn ${limit} MB. Vui lòng chọn tệp nhỏ hơn.`);
}
