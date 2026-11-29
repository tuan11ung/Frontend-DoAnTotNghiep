import type { ReactNode } from 'react';

export function WorkspaceHeader({ children }: {
  workspace: string;
  section: string;
  children?: ReactNode;
}) {
  return <header className="sticky top-[var(--workspace-top-offset,0px)] z-20 shrink-0 border-b border-slate-200/90 bg-white/95 backdrop-blur">
    <div className="flex h-20 items-center gap-3 px-4 pl-18 sm:gap-4 sm:px-6 sm:pl-20 lg:px-8 xl:px-10">
      <div className="min-w-0 flex-1" />
      {children}
    </div>
  </header>;
}
