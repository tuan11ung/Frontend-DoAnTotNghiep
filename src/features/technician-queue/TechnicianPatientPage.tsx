'use client';

import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ToastMessage } from '@/src/shared/components/ToastMessage';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { technicianApi, TechnicianApiError } from './api/technician-api';
import { useTechnicianAccess } from './hooks/use-technician-queue';
import { TechnicianStatusBadge } from './components/TechnicianOrderList';
import { TechnicianResultPanel } from './components/TechnicianResultPanel';
import type { TechnicianOrderDetail, TechnicianOrderGroup } from './technician-api.types';
import { watchExamQueue } from '@/src/shared/lib/exam-queue-events';

export function TechnicianPatientPage() {
  const access=useTechnicianAccess();
  const params=useParams<{encounterId:string}>();
  const search=useSearchParams();
  const encounterId=Number(params.encounterId),roomId=Number(search.get('roomId'));
  if(access.loading)return <p role="status" className="p-8">Đang kiểm tra phiên đăng nhập…</p>;
  if(!access.allowed)return <div className="p-8"><p>Vui lòng đăng nhập tài khoản kỹ thuật viên CLS.</p><Link href="/patient/login">Đăng nhập</Link></div>;
  if(!Number.isSafeInteger(encounterId)||encounterId<=0||!Number.isSafeInteger(roomId)||roomId<=0)return <div className="p-8"><p role="alert">Thông tin lượt khám hoặc phòng không hợp lệ.</p><Link href="/technician/queue">Về hàng chờ</Link></div>;
  return <PatientWorkspace key={`${access.owner}:${encounterId}:${roomId}`} encounterId={encounterId} roomId={roomId} />;
}

function PatientWorkspace({encounterId,roomId}:{encounterId:number;roomId:number}) {
  const router=useRouter();
  const [group,setGroup]=useState<TechnicianOrderGroup|null>(null);
  const [selectedId,setSelectedId]=useState<number|null>(null);
  const [dirty,setDirty]=useState(false);
  const [error,setError]=useState('');
  const [revision,setRevision]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    const stop=watchExamQueue({kind:'cls'},async()=>{
      try {
        const data=await technicianApi.patient(encounterId,roomId,controller.signal);
        if(controller.signal.aborted)return;
        if(data.encounterId!==encounterId||data.roomId!==roomId)throw new TechnicianApiError('Bệnh nhân không thuộc phòng đang phụ trách.',403);
        setGroup(data);setError('');
        setSelectedId(previous=>data.orders.some(order=>order.id===previous)?previous:data.orders.find(order=>order.status!=='COMPLETED'&&order.status!=='CANCELLED')?.id??data.orders[0]?.id??null);
      }catch(cause){
        if(!controller.signal.aborted){if(cause instanceof TechnicianApiError&&[401,403,404].includes(cause.status))setGroup(null);setError(cause instanceof Error?cause.message:'Không thể tải bệnh nhân.');}
        throw cause;
      }
    },message=>{if(!controller.signal.aborted)setError(message);});
    return()=>{controller.abort();stop();};
  },[encounterId,roomId,revision]);
  function select(id:number){if(id===selectedId)return;if(dirty&&!window.confirm('Kết quả chưa lưu. Bạn có muốn bỏ thay đổi để chuyển dịch vụ?'))return;setDirty(false);setSelectedId(id);}
  function back(){if(dirty&&!window.confirm('Kết quả chưa lưu. Bạn vẫn muốn về hàng chờ?'))return;router.push('/technician/queue');}
  let initials='';
  let birthDate='';
  if(group){
    // Hai chữ cái: chữ đầu của họ và của tên.
    const words=group.patientFullName.trim().split(/\s+/);
    initials=words[0].charAt(0);
    if(words.length>1)initials+=words[words.length-1].charAt(0);
    initials=initials.toUpperCase();
    if(group.orders.length>0&&group.orders[0].patientDob)birthDate=formatDisplayDate(group.orders[0].patientDob);
  }
  const backButton=<button type="button" onClick={back} className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-navy hover:border-tint-border hover:bg-tint focus-visible:outline-2 focus-visible:outline-primary">
    <ArrowLeft aria-hidden="true" className="size-4" />Về hàng chờ
  </button>;
  return <main className="mx-auto max-w-[1500px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:px-10">
    {group&&<ToastMessage message={error} tone="error" durationMs={6000} />}
    {error&&!group&&<p role="alert" className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{error}<button type="button" className="ml-3 underline" onClick={()=>setRevision(value=>value+1)}>Tải lại</button></p>}
    {!group&&<div>{backButton}</div>}
    {!group&&!error&&<p role="status">Đang tải bệnh nhân và các dịch vụ tại phòng…</p>}
    {group&&<><header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full border border-tint-border bg-tint text-base font-bold text-primary">{initials}</span>
          <div className="min-w-0 space-y-1">
            <h1 className="text-2xl leading-tight font-bold text-ink wrap-anywhere md:text-3xl">{group.patientFullName}</h1>
            <p className="text-sm text-ink-muted tabular-nums">{group.patientCode} · Lượt khám #{group.encounterId}{birthDate&&` · Ngày sinh: ${birthDate}`}{group.roomName&&` · ${group.roomName}`}</p>
          </div>
        </div>
        {backButton}
      </header>
      <div className="grid items-start gap-5 lg:grid-cols-12">
        <aside aria-label="Danh sách dịch vụ tại phòng" className="min-w-0 space-y-4 rounded-lg border border-slate-300 bg-white p-5 shadow-card lg:sticky lg:top-28 lg:col-span-4">
          <h2 className="relative inline-block pb-2 text-lg font-bold text-ink after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-12 after:rounded-full after:bg-danger/80 after:content-['']">Dịch vụ tại phòng ({group.orders.length})</h2>
          <nav aria-label="Dịch vụ của bệnh nhân" className="max-h-[65vh] space-y-2 overflow-y-auto">{group.orders.map(order=><button
            key={order.id} type="button" aria-current={selectedId===order.id?'true':undefined} onClick={()=>select(order.id)}
            className={`w-full space-y-2.5 rounded-lg border p-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary ${selectedId===order.id?'border-primary bg-tint/70':'border-slate-200 hover:bg-slate-50'}`}>
            <span className="block text-base font-semibold text-ink text-pretty">{order.serviceName}</span>
            <span className="flex flex-wrap items-center justify-between gap-2"><TechnicianStatusBadge status={order.status} /><span className="text-xs font-semibold text-ink-muted tabular-nums">Chỉ định #{order.id}</span></span>
          </button>)}</nav>
        </aside>
        <section aria-label="Chi tiết kết quả dịch vụ cận lâm sàng" className="min-w-0 rounded-lg border border-slate-300 bg-white p-5 shadow-card sm:p-6 lg:col-span-8">
          {selectedId&&<ServiceResult key={selectedId} orderId={selectedId} encounterId={encounterId} roomId={roomId}
            onChanged={()=>setRevision(value=>value+1)} onClose={()=>router.push('/technician/queue')} onDirtyChange={setDirty} />}
        </section>
      </div>
    </>}
  </main>;
}

function ServiceResult({orderId,encounterId,roomId,onChanged,onClose,onDirtyChange}:{orderId:number;encounterId:number;roomId:number;onChanged:()=>void;onClose:()=>void;onDirtyChange:(dirty:boolean)=>void}) {
  const [snapshot,setSnapshot]=useState<{attempt:number;detail:TechnicianOrderDetail|null;error:string}|null>(null);
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();
    technicianApi.getDetail(orderId,controller.signal).then(detail=>{
      if(controller.signal.aborted)return;
      if(detail.order.encounterId!==encounterId||detail.order.roomId!==roomId)throw new Error('Dịch vụ không thuộc bệnh nhân hoặc phòng đang thực hiện.');
      setSnapshot({attempt,detail,error:''});
    }).catch(cause=>{if(!controller.signal.aborted)setSnapshot({attempt,detail:null,error:cause instanceof Error?cause.message:'Không thể tải kết quả.'});});
    return()=>controller.abort();
  },[orderId,encounterId,roomId,attempt]);
  if(snapshot?.attempt!==attempt)return <p role="status">Đang tải dịch vụ…</p>;
  if(!snapshot.detail)return <p role="alert" className="text-sm text-rose-700">{snapshot.error}<button type="button" className="ml-3 underline" onClick={()=>setAttempt(value=>value+1)}>Tải lại dịch vụ</button></p>;
  return <TechnicianResultPanel key={attempt} initialDetail={snapshot.detail} onClose={onClose} onChanged={onChanged} onDirtyChange={onDirtyChange} onReload={()=>setAttempt(value=>value+1)} />;
}
