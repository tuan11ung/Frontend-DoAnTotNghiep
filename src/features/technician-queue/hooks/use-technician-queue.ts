'use client';

import { watchExamQueue } from '@/src/shared/lib/exam-queue-events';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { AUTH_STORAGE_KEY, getStoredAuthSession, type AuthSession } from '@/src/features/auth/utils/auth-storage';
import { technicianApi, TECHNICIAN_ROLE } from '../api/technician-api';
import type { TechnicianOrderGroup, TechnicianRoom, TechnicianMedicalService, TechnicianPage, TechnicianQueueFilters } from '../technician-api.types';

function subscribe(callback: () => void) {
  const listener = (event: StorageEvent) => { if (event.key === null || event.key === AUTH_STORAGE_KEY) callback(); };
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}
function sessionSnapshot() {
  try { return JSON.stringify(getStoredAuthSession()); } catch { return 'null'; }
}

export function useTechnicianAccess() {
  const owner = useSyncExternalStore(subscribe, sessionSnapshot, () => 'loading');
  const session = useMemo(() => owner === 'loading' ? null : JSON.parse(owner) as AuthSession | null, [owner]);
  return { owner: session ? JSON.stringify([session.hospitalId, session.staffId, session.roles]) : owner, session, loading: owner === 'loading', allowed: session?.roles.includes(TECHNICIAN_ROLE) ?? false };
}

export function technicianErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Không thể xử lý yêu cầu. Vui lòng thử lại.';
}

function defaultQueueFilters(): TechnicianQueueFilters {
  return { status: 'ORDERED', pageSize: 10, serviceId: '', fromDate: '', toDate: '', page: 0 };
}

export function useTechnicianQueue() {
  const [filters, setFilters] = useState<TechnicianQueueFilters>(defaultQueueFilters);
  const [roomQueue, setRoomQueue] = useState<{ rooms: TechnicianRoom[]; heads: TechnicianOrderGroup[]; error: string; version: number }>({ rooms: [], heads: [], error: '', version: -1 });
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [catalogVersion, setCatalogVersion] = useState(0);
  const [catalog, setCatalog] = useState<{ data: TechnicianMedicalService[]; error: string; version: number }>({ data: [], error: '', version: -1 });
  const [snapshot, setSnapshot] = useState<{ key: string; data: TechnicianPage<TechnicianOrderGroup> | null; error: string; version: number }>({ key: '', data: null, error: '', version: -1 });
  const filterKey = JSON.stringify(filters);
  const invalidDates = Boolean(filters.fromDate && filters.toDate && filters.fromDate > filters.toDate);

  useEffect(() => {
    const controller = new AbortController();
    void technicianApi.getServices(controller.signal).then(data => {
      if (!controller.signal.aborted) setCatalog({ data, error: '', version: catalogVersion });
    }).catch(error => {
      if (!controller.signal.aborted) setCatalog({ data: [], error: technicianErrorMessage(error), version: catalogVersion });
    });
    return () => controller.abort();
  }, [catalogVersion]);

  useEffect(() => watchExamQueue({ kind: 'cls' }, async signal => {
    const rooms = await technicianApi.getRooms(signal);
    // An unfiltered first row is the in-room, called, or next waiting patient for this room.
    const pages = await Promise.all(rooms.map(room => technicianApi.searchRoomQueue({
      ...defaultQueueFilters(), roomId: room.id, status: 'ACTIVE', pageSize: 1,
    }, signal)));
    if (!signal.aborted) setRoomQueue({ rooms, heads: pages.flatMap(page => page.content), error: '', version: refreshVersion });
  }, error => setRoomQueue(previous => ({ ...previous, error, version: refreshVersion }))), [refreshVersion]);

  useEffect(() => {
    if (invalidDates) return;
    return watchExamQueue({ kind: 'cls' }, async signal => {
      const data = await technicianApi.searchRoomQueue(filters, signal);
      if (signal.aborted) return;
      const lastPage = Math.max(0, data.totalPages - 1);
      if (filters.page > lastPage) {
        setFilters(current => ({ ...current, page: lastPage }));
        return;
      }
      setSnapshot({ key: filterKey, data, error: '', version: refreshVersion });
    }, error => {
      setSnapshot(previous => ({ key: filterKey, data: previous.key === filterKey ? previous.data : null, error, version: refreshVersion }));
    });
  }, [filters, filterKey, refreshVersion, invalidDates]);

  const current = snapshot.key === filterKey;
  return {
    filters,
    rooms: roomQueue.rooms,
    roomHeads: roomQueue.heads,
    roomError: roomQueue.error,
    roomLoading: roomQueue.version !== refreshVersion,
    changeFilters: (next: Partial<TechnicianQueueFilters>) => setFilters(current => ({ ...current, ...next, page: next.page ?? 0 })),
    resetFilters: () => setFilters(defaultQueueFilters()),
    data: current && !invalidDates ? snapshot.data : null,
    loading: !invalidDates && (!current || !snapshot.data && !snapshot.error),
    refreshing: current && snapshot.version !== refreshVersion,
    error: invalidDates ? 'Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.' : current ? snapshot.error : '',
    refresh: () => setRefreshVersion(value => value + 1),
    services: catalog.data,
    catalogLoading: catalog.version !== catalogVersion,
    catalogError: catalog.error,
    retryCatalog: () => setCatalogVersion(value => value + 1),
  };
}
