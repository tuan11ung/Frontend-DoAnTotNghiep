import type { ReactNode } from 'react';
import { AppHeader } from './AppHeader';

export function WorkspaceHeader({ children }: {
  workspace: string;
  section: string;
  children?: ReactNode;
}) {
  return <AppHeader variant="workspace" purpose="workspace-navigation-header">
    <div className="min-w-0 flex-1" />
    {children}
  </AppHeader>;
}
