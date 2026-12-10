import { AccountName } from '@/src/shared/components/layout/AccountName';
import Link from 'next/link';
import { Building2, ChevronRight, HeartPulse, ListOrdered, Microscope } from 'lucide-react';
import type { TechnicianQueueData } from '../types';

interface TechnicianSidebarProps {
  technician: TechnicianQueueData['technician'];
  facility: TechnicianQueueData['facility'];
}

export function TechnicianSidebar({ technician, facility }: TechnicianSidebarProps) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[280px] flex-col bg-navy text-white lg:flex">
      <Link className="flex h-20 shrink-0 items-center gap-3 border-b border-white/10 px-5 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white" href="/">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-primary"><HeartPulse aria-hidden="true" className="h-6 w-6" /></span>
        <span><span className="block text-base font-extrabold tracking-tight">MedConnect</span><span className="mt-0.5 block text-xs text-tint-border/65">Không gian kỹ thuật viên</span></span>
      </Link>
      <div className="border-b border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/7 p-3 ring-1 ring-white/10">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-tint-border text-navy"><Building2 aria-hidden="true" className="h-5 w-5" /></span>
          <div className="min-w-0"><p className="truncate text-sm font-bold">{facility.name}</p><p className="mt-1 text-[11px] text-tint-border/60">{facility.description}</p></div>
        </div>
      </div>
      <nav aria-label="Điều hướng kỹ thuật viên" className="flex-1 px-3 py-6">
        <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.14em] text-tint-border/45">Thực hiện cận lâm sàng</p>
        <Link aria-current="page" className="flex min-h-11 items-center gap-3 rounded-lg bg-white px-3 text-sm font-bold text-primary shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" href="/technician/queue"><ListOrdered aria-hidden="true" className="h-[18px] w-[18px] text-primary" /><span className="flex-1">Hàng chờ phòng CLS</span><ChevronRight aria-hidden="true" className="h-4 w-4 text-slate-400" /></Link>
      </nav>
      <div className="border-t border-white/10 p-5">
        <div className="flex items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tint-border/10 text-tint-border"><Microscope aria-hidden="true" className="h-5 w-5" /></span><div><p className="text-sm font-bold"><AccountName fallback="Kỹ thuật viên" /></p><p className="mt-1 text-xs text-tint-border/55">Kỹ thuật viên · {technician.specialty}</p></div></div>
      </div>
    </aside>
  );
}
