'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, LoaderCircle, LockKeyhole, UserRound } from 'lucide-react';
import { clearStoredAuthSession, createAuthSession, storeAuthSession } from '../utils/auth-storage';
import { InitialPasswordForm } from './InitialPasswordForm';
import { loginAccount, LoginApiError } from '../api/auth-api';
import { useBookingReturnTo } from '../hooks/use-booking-return-to';
import { getPatientAuthHref, getPostLoginDestination } from '../utils/booking-return';

export function LoginForm({ onSetupChange }: { onSetupChange?: (active: boolean) => void }) {
  const router = useRouter();
  const passwordChanged = useSearchParams().get('passwordChanged') === '1';
  const returnTo = useBookingReturnTo();
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loginError, setLoginError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitting = useRef(false);
  const [restrictedToken, setRestrictedToken] = useState<string | null>(null);
  const [setupNotice, setSetupNotice] = useState('');

  useEffect(() => {
    onSetupChange?.(restrictedToken !== null);
  }, [restrictedToken, onSetupChange]);

  function updateSetupStep(active: boolean) {
    const url = new URL(window.location.href);
    if (active) {
      url.searchParams.delete('passwordChanged');
      url.searchParams.set('step', 'initial-password');
    } else {
      url.searchParams.delete('step');
    }
    window.history.replaceState(null, '', url);
  }

  function finishSetup(notice = '') {
    setRestrictedToken(null);
    setSetupNotice(notice);
    updateSetupStep(false);
    window.requestAnimationFrame(() => passwordInputRef.current?.focus());
  }

  const showLoginError = (message: string) => {
    setLoginError(message);
    setPassword('');
    setPasswordVisible(false);
    window.requestAnimationFrame(() => passwordInputRef.current?.focus());
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setLoginError('');
    setSetupNotice('');
    setIsSubmitting(true);

    try {
      const result = await loginAccount({ login, password });
      if (result.status === 'password-change-required') {
        clearStoredAuthSession();
        setPassword('');
        setPasswordVisible(false);
        setRestrictedToken(result.restrictedToken);
        updateSetupStep(true);
        return;
      }

      const { accessToken, refreshToken, fullName } = result.session;

      const authSession = createAuthSession(accessToken, refreshToken, fullName);
      storeAuthSession(authSession, rememberMe);
      router.replace(getPostLoginDestination(authSession.roles, returnTo));
    } catch (error) {
      showLoginError(
        error instanceof LoginApiError
          ? error.message
          : 'Không thể kết nối đến máy chủ. Vui lòng thử lại.',
      );
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  if (restrictedToken) {
    return <InitialPasswordForm token={restrictedToken}
      onCancel={() => finishSetup()}
      onExpired={() => finishSetup('Phiên đổi mật khẩu đã hết hiệu lực. Vui lòng đăng nhập lại hoặc liên hệ lễ tân nếu mật khẩu tạm đã hết hạn.')}
      onDone={() => finishSetup('Mật khẩu đã được cập nhật. Vui lòng đăng nhập bằng mật khẩu mới.')} />;
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      {setupNotice && <p role="status" className="rounded-lg bg-blue-50 p-3 text-sm leading-6 text-slate-800">{setupNotice}</p>}
      {passwordChanged && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm leading-6 text-emerald-800">Mật khẩu đã được cập nhật. Vui lòng đăng nhập bằng mật khẩu mới.</p>}
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="login">
          Tên đăng nhập, số điện thoại hoặc email <span className="text-rose-600">*</span>
        </label>
        <div className="relative">
          <UserRound aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" />
          <input
            autoComplete="username"
            className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm font-medium text-ink outline-none transition placeholder:text-ink-muted focus:border-primary focus:bg-white focus:ring-4 focus:ring-tint-border"
            id="login"
            onChange={(event) => setLogin(event.target.value)}
            placeholder="Tên đăng nhập, số điện thoại hoặc email"
            value={login}
            name="login"
            required
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="password">
          Mật khẩu <span className="text-rose-600">*</span>
        </label>
        <div className="relative">
          <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted" />
          <input
            autoComplete="current-password"
            className="login-password-input h-12 w-full rounded-lg border border-slate-200 bg-slate-50 pl-11 pr-12 text-sm font-medium text-ink outline-none transition placeholder:text-ink-muted focus:border-primary focus:bg-white focus:ring-4 focus:ring-tint-border"
            id="password"
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Nhập mật khẩu"
            required
            ref={passwordInputRef}
            type={passwordVisible ? 'text' : 'password'}
            value={password}
          />
          <button
            aria-label={passwordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            aria-pressed={passwordVisible}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-ink-muted transition-colors hover:text-primary-pressed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onClick={() => setPasswordVisible((visible) => !visible)}
            type="button"
          >
            {passwordVisible ? (
              <EyeOff aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Eye aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </div>

        {loginError && (
          <p className="mt-3 text-sm font-medium text-rose-700" role="alert">
            {loginError}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink-muted">
            <input
              className="h-4 w-4 rounded border-slate-300 accent-primary focus:ring-primary"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              type="checkbox"
            />
            Duy trì đăng nhập
          </label>
          <Link
            className="text-sm font-semibold text-primary transition-colors hover:text-primary-pressed hover:underline"
            href={getPatientAuthHref('forgot-password', returnTo)}
          >
            Quên mật khẩu?
          </Link>
        </div>
      </div>

      <button
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-navy px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy active:bg-primary-pressed disabled:cursor-not-allowed disabled:opacity-70"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" /> : null}
        {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
      </button>

    </form>
  );
}
