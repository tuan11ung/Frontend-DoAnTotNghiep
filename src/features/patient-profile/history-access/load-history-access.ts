import { accountRequest } from '../profile-api';

export interface View { id: number; viewedAt: string; doctorName: string; hospitalName: string; encounterCode: string; resource: string; eventType: string }

/** The current endpoint returns fixed batches of 20 without a total. */
export async function loadHistoryAccess(patientId: number, token: string, signal: AbortSignal): Promise<View[]> {
  const logs = new Map<number, View>();
  for (let page = 0; page <= 10000; page++) {
    signal.throwIfAborted();
    const batch = await accountRequest('history-access/list', token, { patientId, page }, signal) as { page: number; logs: View[] };
    signal.throwIfAborted();
    if (!batch || batch.page !== page || !Array.isArray(batch.logs)) throw new Error('Dữ liệu nhật ký không hợp lệ. Vui lòng tải lại.');
    batch.logs.forEach(log => logs.set(log.id, log));
    if (batch.logs.length < 20) return [...logs.values()];
  }
  throw new Error('Nhật ký quá lớn để tải đầy đủ. Vui lòng liên hệ cơ sở y tế.');
}
