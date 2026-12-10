'use client';

import { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { LoginForm } from './components/LoginForm';
import { AuthContinuationLink, BookingContinuationNotice } from './components/AuthContinuation';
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

            {!initialPasswordActive && <>
              <div className="my-7 h-px bg-slate-100" />

              <p className="flex flex-wrap items-center justify-center gap-1.5 text-center text-sm font-medium text-ink-muted">
                Chưa có tài khoản?
                <AuthContinuationLink
                  className="inline-flex items-center gap-1 font-bold text-primary transition-colors hover:text-primary-pressed"
                  page="register"
                >
                  Đăng ký ngay
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </AuthContinuationLink>
              </p>
            </>}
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
