import { authenticatedFetch } from '@/src/shared/lib/authenticated-fetch';
import { clearStoredAuthSession, getStoredAuthSession } from '../../auth/auth-storage';

interface ApiResponse<T> {
  success: boolean;
  message?: string | null;
  data?: T | null;
  strCode?: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export class AdminApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const ADMIN_PAGEABLE = { page: 0, size: 200, sortDirection: 'ASC' } as const;

export async function adminRequest<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const authSession = getStoredAuthSession();
  if (!authSession?.roles.includes('HOSPITAL_ADMIN')) {
    throw new AdminApiError('Phiên quản trị cơ sở không hợp lệ.', 401);
  }

  const isFormData = body instanceof FormData;
  const response = await authenticatedFetch(`/api/admin/facility/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${authSession.accessToken}`,
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    },
    body: isFormData ? body : JSON.stringify(body),
    signal,
  });
  const result = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (response.status === 401 || (response.status === 403 && result?.strCode !== 'STAFF_ADMIN_STATUS_CHANGE_FORBIDDEN')) {
    clearStoredAuthSession();
  }
  if (!response.ok || !result?.success || result.data === undefined || result.data === null) {
    throw new AdminApiError(
      result?.message || 'Không thể xử lý yêu cầu. Vui lòng thử lại.',
      response.status,
      result?.strCode,
      result?.data,
    );
  }

  return result.data;
}

export async function loadAdminPages<T>(path: string, body: Record<string, unknown>, signal?: AbortSignal): Promise<T[]> {
  const result: T[] = [];
  for (let page = 0; page <= 10000; page++) {
    const data = await adminRequest<PageResponse<T>>(path, { ...body, pageable: { ...(body.pageable as object ?? {}), page, size: 200 } }, signal);
    if (!Array.isArray(data.content) || data.page !== page || !Number.isInteger(data.totalPages)) throw new Error('Dữ liệu phân trang không hợp lệ.');
    result.push(...data.content);
    if (page + 1 >= data.totalPages) return result;
  }
  throw new Error('Danh mục quá lớn. Vui lòng thu hẹp tìm kiếm.');
}
