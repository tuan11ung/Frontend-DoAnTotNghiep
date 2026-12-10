'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { usePatientNavigation } from '@/src/features/auth/hooks/use-patient-navigation';
import { AUTH_STORAGE_KEY, getStoredPatientToken } from '@/src/features/auth/utils/auth-storage';
import { useAccountIdentity } from '@/src/features/auth/hooks/use-account-identity';
import { getNotificationFeed, EMPTY_NOTIFICATIONS } from '../api/notification-feed';

function subscribeAuth(callback: () => void) {
  const onStorage = (event: StorageEvent) => { if (event.key === AUTH_STORAGE_KEY || event.key === null) callback(); };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}
const noSubscription = () => () => {};
const getEmpty = () => EMPTY_NOTIFICATIONS;
/** allowStaff: cho phép tài khoản nhân viên dùng chuông (mặc định chỉ tài khoản bệnh nhân). */
export function usePatientNotifications({ allowStaff = false }: { allowStaff?: boolean } = {}) {
  const patientAuth = usePatientNavigation();
  const identity = useAccountIdentity();
  const token = useSyncExternalStore(subscribeAuth, getStoredPatientToken, () => null);
  let signedIn = patientAuth.isAuthenticated;
  if (allowStaff && identity.isAuthenticated) {
    signedIn = true;
  }
  const auth = { ...patientAuth, isAuthenticated: signedIn };
  const owner = signedIn ? token : null;
  const feed = useMemo(() => owner ? getNotificationFeed(owner) : null, [owner]);
  const data = useSyncExternalStore(feed?.subscribe ?? noSubscription, feed?.getSnapshot ?? getEmpty, getEmpty);
  return { ...data, ...auth, feed };
}
