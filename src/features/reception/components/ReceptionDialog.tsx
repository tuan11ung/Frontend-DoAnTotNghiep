'use client';

import type { ReactNode } from 'react';
import { DetailModal } from '@/src/shared/components/DetailModal';


export function ReceptionDialog({
  title, onClose, children, wide = false, headerBadge, flush = false, open = true, compact = false, onAfterClose,
}: {
  title: string;
  headerBadge?: ReactNode;
  wide?: boolean;
  compact?: boolean;
  flush?: boolean;
  onClose: () => void;
  open?: boolean;
  onAfterClose?: () => void;
  children: ReactNode;
}) {
  return (
    <DetailModal title={title} badge={headerBadge} open={open} onClose={onClose} onAfterClose={onAfterClose}
      flush={flush}
      panelClassName={`${compact ? 'reception-surface' : ''} ${wide ? 'max-w-4xl' : 'record-modal-short max-w-[40rem]'}`}>
      {children}
    </DetailModal>
  );
}
