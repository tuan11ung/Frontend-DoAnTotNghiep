'use client';

import { useEffect, useState } from 'react';
import { synchronizeBusinessTime } from '@/src/shared/lib/business-time';
import { HeartbeatLoader } from './HeartbeatLoader';

type TimeResponse = { now: string; zone: string; demoEnabled: boolean };

export function BusinessTimeProvider({ children }: { children: React.ReactNode }) {
  const [time, setTime] = useState<TimeResponse | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/public/time/current', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
      cache: 'no-store', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]),
    }).then(async response => {
      const result = await response.json();
      if (!response.ok || !result.success || !result.data || typeof result.data.demoEnabled !== 'boolean') {
        throw new Error('Không thể lấy giờ hệ thống.');
      }
      if (controller.signal.aborted) return;
      synchronizeBusinessTime(result.data.now);
      setTime(result.data);
    }).catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [attempt]);

  if (!time) {
    if (!error) {
      return <HeartbeatLoader />;
    }
    return <div className="p-8 text-center" role="status">
      <p>Không thể đồng bộ giờ hệ thống. Kiểm tra backend rồi thử lại.</p>
      <button className="mt-3 rounded border px-4 py-2" onClick={() => { setError(false); setAttempt(value => value + 1); }}>Thử lại</button>
    </div>;
  }

  return <>{children}</>;
}
