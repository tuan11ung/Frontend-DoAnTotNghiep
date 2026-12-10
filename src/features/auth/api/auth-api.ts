import { authenticatedFetch } from '@/src/shared/lib/authenticated-fetch';
import { getStoredAuthSession, type AuthSession } from '../utils/auth-storage';
import type { LoginRequest, LoginSession } from '../login/login.types';

const INVALID_LOGIN_MESSAGE = 'Thông tin đăng nhập không chính xác. Vui lòng kiểm tra lại.';
const CONNECTION_ERROR = 'Không thể kết nối đến máy chủ. Vui lòng thử lại.';

export class LoginApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'LoginApiError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

type LoginResult =
  | { status: 'authenticated'; session: LoginSession }
  | { status: 'password-change-required'; restrictedToken: string };

export async function loginAccount({ login, password }: LoginRequest): Promise<LoginResult> {
  let response: Response;

  try {
    response = await authenticatedFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login: login.trim(), password }),
    });
  } catch {
    throw new LoginApiError(CONNECTION_ERROR);
  }

  const result: unknown = await response.json().catch(() => null);
  const data = isRecord(result) && isRecord(result.data) ? result.data : null;
  const message =
    response.status !== 401 && isRecord(result) && typeof result.message === 'string'
      ? result.message || INVALID_LOGIN_MESSAGE
      : INVALID_LOGIN_MESSAGE;

  if (response.ok && isRecord(result) && result.success === true
    && data?.code === 'PASSWORD_CHANGE_REQUIRED'
    && typeof data.restrictedToken === 'string' && data.restrictedToken) {
    return { status: 'password-change-required', restrictedToken: data.restrictedToken };
  }

  if (
    !response.ok ||
    !isRecord(result) ||
    result.success !== true ||
    !data ||
    typeof data.accessToken !== 'string' ||
    !data.accessToken ||
    typeof data.refreshToken !== 'string' ||
    !data.refreshToken
  ) {
    throw new LoginApiError(message);
  }

  return {
    status: 'authenticated',
    session: {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      fullName: typeof data.fullName === 'string' ? data.fullName.trim() || undefined : undefined,
    },
  };
}

export async function changeInitialPassword(restrictedToken: string, currentPassword: string, newPassword: string) {
  const response = await fetch('/api/auth/change-initial-password', {
    method: 'POST',
    cache: 'no-store',
    headers: { Authorization: `Bearer ${restrictedToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (response.status === 401 || response.status === 403) return false;
  const result: unknown = await response.json().catch(() => null);
  if (!response.ok || !isRecord(result) || result.success !== true || result.data !== true) {
    throw new LoginApiError(isRecord(result) && typeof result.message === 'string'
      ? result.message : 'Không thể đổi mật khẩu. Vui lòng thử lại.');
  }
  return true;
}

export async function logoutAccount(session: AuthSession | null = getStoredAuthSession(), allSessions = false): Promise<void> {
  if (!session?.accessToken) return;
  const response = await authenticatedFetch('/api/auth/logout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.accessToken}` },
    body: JSON.stringify({ refreshToken: session.refreshToken, allSessions }),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('Không thể thu hồi phiên đăng nhập trên máy chủ.');
}
