'use client';

import { useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { MedicalChatScreen } from './MedicalChatScreen';
import styles from './MedicalChatWidget.module.css';

export function MedicalChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    launcherRef.current?.focus();
  }

  // Keep one mounted chat across public/patient pages, including while minimized.
  if (/^\/(admin|doctor|reception|technician|leader)(\/|$)/.test(pathname)) return null;
  return (
    <>
      <div id="medical-chat-panel" role="dialog" aria-label="Trợ lý y tế" inert={!open} data-open={open}
        onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); close(); } }}
        className={`${styles.panel} fixed right-3 bottom-23 z-[70] flex h-[min(640px,calc(100dvh-160px))] w-[min(400px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-6 sm:bottom-24`}>
        <MedicalChatScreen active={open} onClose={close} />
      </div>
      <button ref={launcherRef} type="button" onClick={() => open ? close() : setOpen(true)}
        aria-label={open ? 'Thu nhỏ chat y tế' : 'Mở chat y tế'} aria-expanded={open} aria-controls="medical-chat-panel"
        className="fixed right-3 bottom-4 z-[70] flex size-14 items-center justify-center rounded-full! bg-blue-600 text-white shadow-lg transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 sm:right-6 sm:bottom-5">
        <MessageCircle aria-hidden="true" className="size-7" />
      </button>
    </>
  );
}
