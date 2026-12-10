'use client';

import { useRef, useState, type FormEvent } from 'react';
import { changeInitialPassword, LoginApiError } from '../api/auth-api';
import { resetPasswordErrors } from '../forgot-password/reset-demo';

const inputClass = 'mt-1.5 h-12 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-ink outline-none focus:border-primary focus:ring-4 focus:ring-tint-border';

export function InitialPasswordForm({ token, onCancel, onExpired, onDone }: {
  token: string;
  onCancel: () => void;
  onExpired: () => void;
  onDone: () => void;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const data = new FormData(event.currentTarget);
    const current = String(data.get('currentPassword') ?? '');
    const password = String(data.get('password') ?? '');
    const confirmation = String(data.get('confirmation') ?? '');
    const validation = resetPasswordErrors({ password, confirmation });
    if (new TextEncoder().encode(password).length > 72) {
      validation.password = 'Mật khẩu mới không được vượt quá 72 byte.';
    }
    if (current === password) validation.password = 'Mật khẩu mới phải khác mật khẩu tạm.';
    setErrors(validation);
    if (Object.keys(validation).length) return;
    submitting.current = true;
    setBusy(true);
    try {
      const changed = await changeInitialPassword(token, current, password);
      if (changed) onDone();
      else onExpired();
    } catch (cause) {
      setErrors({ server: cause instanceof LoginApiError ? cause.message : 'Không thể kết nối đến máy chủ. Vui lòng thử lại.' });
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="space-y-4">
        <p className="text-sm text-ink-muted">Nhập mật khẩu tạm do lễ tân cấp và đặt mật khẩu mới để tiếp tục.</p>
        {([
          ['currentPassword', 'Mật khẩu tạm', 'current-password'],
          ['password', 'Mật khẩu mới', 'new-password'],
          ['confirmation', 'Nhập lại mật khẩu mới', 'new-password'],
        ] as const).map(([name, label, autoComplete]) => (
          <div key={name}>
            <label className="block text-sm font-semibold text-ink">
              {label}
              <input name={name} type="password" required maxLength={255} className={inputClass}
                autoComplete={autoComplete} aria-invalid={Boolean(errors[name])}
                aria-describedby={errors[name] ? `initial-${name}-error` : undefined} />
            </label>
            {errors[name] && <p id={`initial-${name}-error`} role="alert" className="mt-1 text-sm text-rose-700">{errors[name]}</p>}
          </div>
        ))}
        {errors.server && <p role="alert" className="text-sm text-rose-700">{errors.server}</p>}
        <button type="submit" className="h-12 w-full rounded-lg bg-navy px-4 text-sm font-bold text-white disabled:opacity-70">
          {busy ? 'Đang đổi mật khẩu…' : 'Đổi mật khẩu'}
        </button>
        <button type="button" className="h-12 w-full rounded-lg border border-navy bg-white px-4 text-sm font-bold text-navy transition-colors hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy" onClick={onCancel}>
          Quay lại đăng nhập
        </button>
      </fieldset>
    </form>
  );
}
