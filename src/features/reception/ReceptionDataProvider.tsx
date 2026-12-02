'use client';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { RecordStyleProvider } from '@/src/shared/components/RecordStyleProvider';
import { receptionApi } from './api/reception-api';

interface ReceptionData { api: typeof receptionApi; demo: boolean; href: (tab?: string, extra?: Record<string, string>) => string }
const Context = createContext<ReceptionData | null>(null);
export function ReceptionDataProvider({ children }: { children: ReactNode }) {
  const value = useMemo<ReceptionData>(() => ({
    demo: false, api: receptionApi,
    href: (tab, extra) => {
      const params = new URLSearchParams(extra);
      const path = tab === 'checkout' ? '/reception/payments' : tab === 'appointments' ? '/reception/appointments' : '/reception';
      if (tab && path === '/reception') params.set('tab', tab);
      return path + (params.size ? '?' + params : '');
    },
  }), []);
  return <Context.Provider value={value}><RecordStyleProvider>{children}</RecordStyleProvider></Context.Provider>;
}
export function useReceptionData() {
  const data = useContext(Context);
  if (!data) throw new Error('ReceptionDataProvider is required.');
  return data;
}
