'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { clearStoredAuthSession, getStoredAuthSession } from '@/src/features/auth/auth-storage';
import { PATIENT_MODAL_BODY, PATIENT_MODAL_FOOTER, PATIENT_MODAL_FORM, PatientModal } from '@/src/shared/components/PatientModal';
import { authenticatedFetch } from '@/src/shared/lib/authenticated-fetch';
import { BODY_SMALL } from '@/src/shared/styles/public-typography';
import { Feedback, Field, inputClass, primaryClass, secondaryClass } from './ProfileFields';

const passwordFields = [
  { id: 'currentPassword', label: 'Mật khẩu hiện tại', autoComplete: 'current-password', hint: undefined },
  { id: 'newPassword', label: 'Mật khẩu mới', autoComplete: 'new-password', hint: 'Tối thiểu 8 ký tự, bao gồm chữ và số.' },
  { id: 'confirmPassword', label: 'Xác nhận mật khẩu mới', autoComplete: 'new-password', hint: undefined },
];

/** Trả về câu báo lỗi đầu tiên, hoặc chuỗi rỗng nếu hợp lệ. */
function validate(current: string, next: string, confirmation: string): string {
  const hasLetter = /[a-zA-Z]/.test(next);
  const hasDigit = /\d/.test(next);
  if (next.length < 8 || next.length > 255 || !hasLetter || !hasDigit) {
    return 'Mật khẩu mới cần từ 8 đến 255 ký tự, có chữ và số.';
  }
  if (next === current) {
    return 'Mật khẩu mới phải khác mật khẩu hiện tại.';
  }
  if (next !== confirmation) {
    return 'Xác nhận mật khẩu chưa khớp.';
  }
  return '';
}

export function ChangePasswordDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  // Giống Map<String, Boolean> trong Java: id ô mật khẩu -> đang hiện chữ hay không.
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function toggleVisible(id: string) {
    setVisible(current => ({ ...current, [id]: !current[id] }));
  }

  function close() {
    if (!busy) onClose();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const values = new FormData(event.currentTarget);
    const current = String(values.get('currentPassword'));
    const next = String(values.get('newPassword'));
    const confirmation = String(values.get('confirmPassword'));
    const problem = validate(current, next, confirmation);
    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    setError('');
    try {
      const session = getStoredAuthSession();
      if (!session) throw new Error('Vui lòng đăng nhập lại.');
      const response = await authenticatedFetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.accessToken },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Không thể đổi mật khẩu.');
      clearStoredAuthSession();
      router.replace('/patient/login?passwordChanged=1');
    } catch (cause) {
      if (cause instanceof Error) {
        setError(cause.message);
      } else {
        setError('Không thể xử lý mật khẩu. Vui lòng thử lại.');
      }
      setBusy(false);
    }
  }

  return <PatientModal title="Đổi mật khẩu" size="confirm" onClose={close}>
    <form onSubmit={submit} className={PATIENT_MODAL_FORM}>
      <div className={`${PATIENT_MODAL_BODY} space-y-4`}>
        <p className={BODY_SMALL}>Sau khi đổi mật khẩu, bạn cần đăng nhập lại.</p>
        <Feedback error={error} />
        <fieldset disabled={busy} className="min-w-0 space-y-4">
          {passwordFields.map(field => {
            const shown = Boolean(visible[field.id]);
            return <Field key={field.id} id={field.id} label={field.label} hint={field.hint} required>
              <div className="relative">
                <input id={field.id} name={field.id} autoComplete={field.autoComplete} required maxLength={255}
                  type={shown ? 'text' : 'password'} className={`login-password-input ${inputClass} pr-12!`} />
                <button type="button" aria-label={`${shown ? 'Ẩn' : 'Hiện'} ${field.label.toLowerCase()}`} aria-pressed={shown}
                  className="absolute top-0.5 right-0.5 grid size-10 place-items-center text-ink-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                  onClick={() => toggleVisible(field.id)}>
                  {shown ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </Field>;
          })}
        </fieldset>
      </div>
      <footer className={PATIENT_MODAL_FOOTER}>
        <button type="button" disabled={busy} className={secondaryClass} onClick={close}>Hủy</button>
        <button type="submit" disabled={busy} className={primaryClass}>{busy ? 'Đang cập nhật…' : 'Đổi mật khẩu'}</button>
      </footer>
    </form>
  </PatientModal>;
}
