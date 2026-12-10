'use client';

import { useEffect, useState } from 'react';
import { serviceBookingApi, type BookingRankPrice } from '../api/service-booking-api';

type LoadRankPrices = (hospitalId: number, signal: AbortSignal) => Promise<BookingRankPrice[]>;

const emptyPrices: ReadonlyMap<number, number> = new Map();

export function useRankPrices(hospitalId: number | null, loadPrices: LoadRankPrices = serviceBookingApi.rankPrices) {
  const [loaded, setLoaded] = useState<{ hospitalId: number; prices: ReadonlyMap<number, number> } | null>(null);

  useEffect(() => {
    if (hospitalId === null || hospitalId <= 0) return;

    const controller = new AbortController();
    loadPrices(hospitalId, controller.signal).then((items) => {
      if (!controller.signal.aborted) {
        setLoaded({ hospitalId, prices: new Map(items.map(({ rankId, price }) => [rankId, price])) });
      }
    }).catch(() => {
      if (!controller.signal.aborted) {
        setLoaded({ hospitalId, prices: emptyPrices });
      }
    });
    return () => controller.abort();
  }, [hospitalId, loadPrices]);

  return loaded?.hospitalId === hospitalId ? loaded.prices : emptyPrices;
}
