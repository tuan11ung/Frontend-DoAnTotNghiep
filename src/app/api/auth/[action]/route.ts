import { resolveBackendOrigin } from '@/src/shared/lib/backend-origin';
const ENDPOINTS = new Map([
  ['forgot-password', { path: '/api/v1/auth/forgot-password', requiresAuthentication: false }],
  ['reset-password', { path: '/api/v1/auth/reset-password', requiresAuthentication: false }],
  ['change-initial-password', { path: '/api/v1/auth/change-initial-password', requiresAuthentication: true }],
  ['change-password', { path: '/api/v1/auth/change-password', requiresAuthentication: true }],
  ['register', { path: '/api/v1/auth/register', requiresAuthentication: false }],
  ['verify-otp', { path: '/api/v1/auth/verify-otp', requiresAuthentication: false }],
  ['resend-otp', { path: '/api/v1/auth/resend-otp', requiresAuthentication: false }],
  ['login', { path: '/api/v1/auth/login', requiresAuthentication: false }],
  ['refresh', { path: '/api/v1/auth/refresh', requiresAuthentication: false }],
  ['me', { path: '/api/v1/auth/me', requiresAuthentication: true }],
  ['logout', { path: '/api/v1/auth/logout', requiresAuthentication: true }],
]);
const NO_STORE = { 'Cache-Control': 'no-store' };

export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  const endpoint = ENDPOINTS.get(action);
  if (!endpoint) {
    return Response.json({ success: false, message: 'API xác thực không tồn tại.' }, { status: 404, headers: NO_STORE });
  }
  const { path, requiresAuthentication } = endpoint;
  const authorization = request.headers.get('Authorization');
  if (requiresAuthentication && (!authorization?.startsWith('Bearer ') || !authorization.slice(7).trim())) {
    return Response.json({ success: false, message: 'Vui lòng đăng nhập.' }, { status: 401, headers: NO_STORE });
  }
  let body: string | undefined;
  if (action !== 'me') {
    try {
      const text = await request.text();
      const data: unknown = text ? JSON.parse(text) : action === 'logout' ? { allSessions: false } : null;
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Expected a JSON object');
      body = JSON.stringify(data);
    } catch {
      return Response.json({ success: false, message: 'Dữ liệu gửi lên không hợp lệ.' }, { status: 400, headers: NO_STORE });
    }
  }
  try {
    const response = await fetch(`${await resolveBackendOrigin()}${path}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json', 'Content-Type': 'application/json',
        ...(requiresAuthentication && authorization ? { Authorization: authorization } : {}),
      },
      body, cache: 'no-store', signal: AbortSignal.timeout(15_000),
    });
    return Response.json(await response.json(), { status: response.status, headers: NO_STORE });
  } catch {
    return Response.json({
      success: false, status: 502, strCode: 'AUTH_SERVICE_UNAVAILABLE',
      message: 'Không thể kết nối đến máy chủ xác thực. Vui lòng thử lại.',
    }, { status: 502, headers: NO_STORE });
  }
}
