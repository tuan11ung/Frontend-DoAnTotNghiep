'use client';

import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { LoginForm } from './components/LoginForm';
import { BookingContinuationNotice } from './components/AuthContinuation';
import { DETAIL_TITLE } from '@/src/shared/styles/public-typography';

export function LoginPage() {
  const [initialPasswordActive, setInitialPasswordActive] = useState(false);

  return (
    <section className="relative flex flex-1 items-center justify-center overflow-hidden bg-tint px-4 py-12 sm:px-6 sm:py-16">
      <div className="relative w-full max-w-md">
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_24px_70px_-36px_rgba(15,23,42,0.3)]">
          <div className="p-6 sm:p-9">

            <div className="mb-7">
              <h2 className={`${DETAIL_TITLE} text-center`}>
                {initialPasswordActive ? 'Đổi mật khẩu lần đầu' : 'Đăng nhập'}
              </h2>
            </div>

            <BookingContinuationNotice />
            <LoginForm onSetupChange={setInitialPasswordActive} />
          </div>
        </div>

        <p className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-ink-muted">
          <ShieldCheck aria-hidden="true" className="h-4 w-4 text-emerald-700" />
          Thông tin cá nhân của bạn được bảo mật.
        </p>
      </div>
    </section>
  );
}
