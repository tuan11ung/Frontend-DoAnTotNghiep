'use client';

import { useEffect, useRef, useState } from 'react';

/** Tên sự kiện để nơi khác (vd. trang chủ) mở khung chat: window.dispatchEvent(new Event(OPEN_MEDICAL_CHAT_EVENT)). */
export const OPEN_MEDICAL_CHAT_EVENT = 'medical-chat:open';
import { MessageCircle } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { MedicalChatScreen } from './MedicalChatScreen';
import styles from './MedicalChatWidget.module.css';

export function MedicalChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Mở rộng: panel rộng hơn và cao hơn để xem lịch/khung giờ thoải mái (màn hình hẹp vẫn giới hạn theo viewport).
  const [expanded, setExpanded] = useState(false);
  let sizeClass = 'h-[min(640px,calc(100dvh-160px))] w-[min(400px,calc(100vw-24px))]';
  if (expanded) {
    sizeClass = 'h-[min(760px,calc(100dvh-120px))] w-[min(560px,calc(100vw-24px))]';
  }
  // Câu gợi ý do nơi khác truyền vào khi mở chat; id đổi mỗi lần để điền lại cả khi trùng nội dung.
  const [draftRequest, setDraftRequest] = useState<{ text: string; id: number } | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  // Lắng nghe sự kiện mở chat, giống đăng ký một listener trong Java.
  useEffect(() => {
    function handleOpenRequest(event: Event) {
      setOpen(true);
      const detail = (event as CustomEvent<{ prompt?: string }>).detail;
      if (detail && detail.prompt) {
        setDraftRequest(previous => ({ text: String(detail.prompt), id: previous ? previous.id + 1 : 1 }));
      }
    }
    window.addEventListener(OPEN_MEDICAL_CHAT_EVENT, handleOpenRequest);
    return () => window.removeEventListener(OPEN_MEDICAL_CHAT_EVENT, handleOpenRequest);
  }, []);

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
        className={`${styles.panel} fixed right-3 bottom-23 z-[70] flex ${sizeClass} flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-6 sm:bottom-24`}>
        <MedicalChatScreen active={open} expanded={expanded} onToggleExpanded={() => setExpanded(!expanded)} onClose={close} draftRequest={draftRequest} />
      </div>
      <button ref={launcherRef} type="button" onClick={() => open ? close() : setOpen(true)}
        aria-label={open ? 'Thu nhỏ chat y tế' : 'Mở chat y tế'} aria-expanded={open} aria-controls="medical-chat-panel"
        className="fixed right-3 bottom-4 z-[70] flex size-14 items-center justify-center rounded-full! bg-navy text-white shadow-lg ring-2 ring-white/60 transition-colors hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:right-6 sm:bottom-5">
        <MessageCircle aria-hidden="true" className="size-7" />
      </button>
    </>
  );
}
