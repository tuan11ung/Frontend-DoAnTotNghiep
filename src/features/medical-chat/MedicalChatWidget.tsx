'use client';

import { useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { MedicalChatScreen } from './MedicalChatScreen';

const OPEN_EVENT = 'medconnect:open-medical-chat';

export function openMedicalChat() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function MedicalChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(pathname === '/chatbot');
  const launcherRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  function close() {
    setOpen(false);
    launcherRef.current?.focus();
  }

  // Keep one mounted chat across public/patient pages, including while minimized.
  if (/^\/(admin|doctor|reception|technician|leader)(\/|$)/.test(pathname)) return null;
  return (
    <>
      <div id="medical-chat-panel" role="dialog" aria-label="Trợ lý y tế" aria-modal="false"
        onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); close(); } }}
        className={`${open ? 'flex' : 'hidden'} fixed right-3 bottom-23 z-[70] h-[min(640px,calc(100dvh-160px))] w-[min(400px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-6 sm:bottom-24`}>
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
