'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useDemoClockOffset } from '../BusinessTimeProvider';
import { useRecordStyle } from '../RecordStyleProvider';
import { WorkspaceHeader } from './WorkspaceHeader';

export function WorkspaceLayout({
  workspace, section, sidebar, headerActions, contained = false, className = '', children,
}: {
  workspace: string;
  section: string;
  sidebar: ReactNode;
  headerActions?: ReactNode;
  contained?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const recordStyle = useRecordStyle();
  const offset = useDemoClockOffset();
  const style = { '--workspace-top-offset': `${offset}px` } as CSSProperties;

  return <div style={style} className={`min-h-[calc(100dvh-var(--workspace-top-offset))] bg-[#f4f7f7] text-slate-800 ${recordStyle ? 'record-ui' : 'medconnect-admin-scope'} ${className}`}>
    {sidebar}
    <div className={`min-w-0 lg:pl-[280px] ${contained ? 'lg:flex lg:h-[calc(100dvh-var(--workspace-top-offset))] lg:min-h-0 lg:flex-col' : ''}`}>
      <WorkspaceHeader workspace={workspace} section={section}>{headerActions}</WorkspaceHeader>
      <main className={`px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:px-10 ${contained ? 'lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:overflow-y-auto' : ''}`}>
        <div className={`mx-auto w-full min-w-0 max-w-[1500px] ${contained ? 'lg:flex lg:min-h-0 lg:flex-1 lg:flex-col' : ''}`}>
          {children}
        </div>
      </main>
    </div>
  </div>;
}
