'use client';
import { authenticatedFetch } from '@/src/shared/lib/authenticated-fetch';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { getStoredAuthSession, clearStoredAuthSession } from '@/src/features/auth/auth-storage';
import { Feedback, Field, inputClass, primaryClass, secondaryClass } from './ProfileFields';
import { PanelHeader } from '@/src/shared/components/PanelHeader';

export function PasswordInfo() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const current = String(values.get('currentPassword') ?? '');
    const next = String(values.get('newPassword') ?? '');
    const confirmation = String(values.get('confirmPassword') ?? '');
    setError('');
    if (next.length < 8 || next.length > 255 || !/[a-zA-Z]/.test(next) || !/\d/.test(next)) { setError('Mật khẩu mới cần từ 8 đến 255 ký tự, có chữ và số.'); return; }
    if (next === current) { setError('Mật khẩu mới phải khác mật khẩu hiện tại.'); return; }
    if (next !== confirmation) { setError('Xác nhận mật khẩu chưa khớp.'); return; }
    setBusy(true);
    try {
      const session = getStoredAuthSession();
      if (!session) throw new Error('Vui lòng đăng nhập lại.');
      const response = await authenticatedFetch('/api/auth/change-password', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.accessToken }, body: JSON.stringify({ currentPassword: current, newPassword: next }) });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Không thể đổi mật khẩu.');
      clearStoredAuthSession(); form.reset(); setVisible({});
      router.replace('/patient/login?passwordChanged=1');
    } catch (e) { setError(e instanceof Error ? e.message : 'Không thể xử lý mật khẩu. Vui lòng thử lại.'); }
    finally { setBusy(false); }
  }
  function close() { setOpen(false); setError(''); setVisible({}); requestAnimationFrame(() => document.getElementById('password-open')?.focus()); }
  // Nút "Đổi mật khẩu" chỉ hiện khi form đang đóng.
  let openButton = null;
  if (!open) {
    openButton = <button type="button" id="password-open" className={secondaryClass} onClick={() => setOpen(true)}><LockKeyhole aria-hidden="true" className="size-4" />Đổi mật khẩu</button>;
  }
  return <section id="password" aria-labelledby="password-heading" className="scroll-mt-24 pb-5 sm:pb-6">
    <PanelHeader id="password-heading" title="Mật khẩu" description="Sau khi đổi mật khẩu, bạn cần đăng nhập lại." action={openButton} />
    {open && <form id="password-form" onSubmit={save} aria-label="Đổi mật khẩu" className="mt-5 space-y-5 px-5 sm:px-6">
      <Feedback error={error} />
      <fieldset disabled={busy} className="grid gap-5 sm:grid-cols-2">
        {[{ id: 'currentPassword', label: 'Mật khẩu hiện tại', autoComplete: 'current-password' }, { id: 'newPassword', label: 'Mật khẩu mới', autoComplete: 'new-password' }, { id: 'confirmPassword', label: 'Xác nhận mật khẩu mới', autoComplete: 'new-password' }].map(({ id, label, autoComplete }, index) => <div key={id} className={index === 0 ? 'sm:col-span-2 sm:max-w-[calc(50%-0.625rem)]' : ''}><Field id={id} label={`${label} *`} hint={id === 'newPassword' ? 'Tối thiểu 8 ký tự, bao gồm chữ và số.' : undefined}><div className="relative"><input id={id} name={id} autoComplete={autoComplete} autoFocus={index === 0} required maxLength={255} type={visible[id] ? 'text' : 'password'} className={`${inputClass} pr-12`} /><button type="button" aria-label={`${visible[id] ? 'Ẩn' : 'Hiện'} ${label.toLowerCase()}`} aria-pressed={!!visible[id]} className="absolute inset-y-0 right-0 cursor-pointer rounded-lg px-3 text-ink-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-primary" onClick={() => setVisible(v => ({ ...v, [id]: !v[id] }))}>{visible[id] ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div></Field></div>)}
      </fieldset><div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5"><button type="button" disabled={busy} className={secondaryClass} onClick={close}>Hủy</button><button type="submit" disabled={busy} className={primaryClass}><LockKeyhole aria-hidden="true" className="size-4" />{busy ? 'Đang cập nhật…' : 'Cập nhật mật khẩu'}</button></div>
    </form>}
  </section>;
}
