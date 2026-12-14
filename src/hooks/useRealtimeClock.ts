import { useEffect, useRef, useState } from 'react';
import { getLocalDateKey } from '../lib/formatters';

export interface RealtimeClockState {
  now: Date;
  todayKey: string;
  dayRolloverCount: number;
}

/**
 * Menjaga jam real-time berjalan setiap detik dan mendeteksi pergantian hari (00:00)
 * agar pencatatan harian otomatis berpindah ke hari baru tanpa kehilangan riwayat sebelumnya.
 */
export function useRealtimeClock(): RealtimeClockState {
  const [now, setNow] = useState<Date>(() => new Date());
  const [todayKey, setTodayKey] = useState<string>(() => getLocalDateKey());
  const [dayRolloverCount, setDayRolloverCount] = useState<number>(0);
  const lastDateRef = useRef<string>(todayKey);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = new Date();
      setNow(current);
      const currentKey = getLocalDateKey(current);
      if (currentKey !== lastDateRef.current) {
        lastDateRef.current = currentKey;
        setTodayKey(currentKey);
        setDayRolloverCount((c) => c + 1);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  return { now, todayKey, dayRolloverCount };
}
