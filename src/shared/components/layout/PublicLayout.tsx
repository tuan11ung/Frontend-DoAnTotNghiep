'use client';

import React, { ReactNode } from 'react';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';

interface PublicLayoutProps {
  children: ReactNode;
  background?: 'white' | 'muted';
}

export function PublicLayout({ children, background = 'white' }: PublicLayoutProps) {
  // Trang bệnh nhân: nội dung luôn cao hơn màn hình để thanh cuộn luôn có mặt,
  // nhờ vậy chuyển giữa tab dài và tab ngắn không làm giao diện lệch ngang.
  let mainHeight = '';
  if (background === 'muted') {
    mainHeight = 'min-h-[calc(100vh-5rem)]';
  }

  return (
    <div className={`min-h-screen flex flex-col selection:bg-tint-border selection:text-primary ${background === 'muted' ? 'bg-slate-50' : 'overflow-x-hidden bg-white'}`}>
      <PublicHeader />
      <main className={`flex-1 flex flex-col ${mainHeight}`}>{children}</main>
      <PublicFooter />
    </div>
  );
}
