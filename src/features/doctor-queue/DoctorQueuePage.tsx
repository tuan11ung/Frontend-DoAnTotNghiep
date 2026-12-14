'use client';

import { DoctorQueueWorkspaceLive } from './DoctorQueueWorkspaceLive';
import { useDoctorAccess } from './hooks/use-doctor-access';

export function DoctorQueuePage() {
  const access = useDoctorAccess();

  return (
    <div className="min-h-screen bg-[#f4f7f7] text-slate-800">
      <div className="min-w-0">
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:px-10">
          <div className="mx-auto max-w-[1500px] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-ink after:mt-2 after:block after:h-1 after:w-28 after:rounded-full after:bg-danger sm:text-3xl">Hàng chờ phòng khám</h1>
            </div>
            <DoctorQueueWorkspaceLive hospitalId={access.isDoctor ? access.session?.hospitalId : undefined} />
          </div>
        </main>
      </div>
    </div>
  );
}
