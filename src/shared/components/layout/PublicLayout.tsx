'use client';

import React, { ReactNode } from 'react';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';

interface PublicLayoutProps {
  children: ReactNode;
  background?: 'white' | 'muted';
}

export function PublicLayout({ children, background = 'white' }: PublicLayoutProps) {
  return (
    <div className={`min-h-screen flex flex-col selection:bg-blue-100 selection:text-blue-700 ${background === 'muted' ? 'bg-slate-50' : 'overflow-x-hidden bg-white'}`}>
      <PublicHeader />
      <main className="flex-1 flex flex-col">{children}</main>
      <PublicFooter />
    </div>
  );
}
