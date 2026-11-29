// Only these internal patient flows are accepted from the public `next` parameter.
export function getBookingReturnTo(value: string | null | undefined): string | null {
  if (!value || !/^\/(?:booking|patient\/payments\/vnpay\/return)(?:[?#]|$)/.test(value) || /[\\\u0000-\u0020\u007f]/.test(value)) return null;

  try {
    const url = new URL(value, 'https://medconnect.invalid');
    if (url.origin !== 'https://medconnect.invalid' || !['/booking', '/patient/payments/vnpay/return'].includes(url.pathname)) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

export function getPatientAuthHref(page: 'login' | 'register' | 'forgot-password', returnTo?: string | null): string {
  const destination = getBookingReturnTo(returnTo);
  return `/patient/${page}${destination ? `?${new URLSearchParams({ next: destination })}` : ''}`;
}

export function getStaffWorkspace(roles: readonly string[]): string | null {
  if (roles.includes('SUPER_ADMIN')) return '/admin/system';
  if (roles.includes('HOSPITAL_ADMIN')) return '/admin/facility';
  if (roles.includes('HOSPITAL_LEADER')) return '/leader/notable-encounters';
  if (roles.includes('RECEPTIONIST')) return '/reception';
  if (roles.includes('DOCTOR')) return '/doctor/queue';
  if (roles.includes('PARACLINICAL_TECHNICIAN')) return '/technician/queue';
  return null;
}

export function getPostLoginDestination(roles: readonly string[], returnTo?: string | null): string {
  return getStaffWorkspace(roles)
    ?? (roles.includes('PATIENT') ? getBookingReturnTo(returnTo) ?? '/patient/profile' : '/');
}
