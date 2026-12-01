"use client";
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { AdminListPanel } from '@/src/shared/components/admin-table/AdminListPanel';
import { AdminTable } from '@/src/shared/components/admin-table/AdminTable';
import { AdminDetailRow } from '@/src/shared/components/admin-table/AdminDetailRow';
import { AdminTableAction } from '@/src/shared/components/admin-table/AdminTableAction';
import { AppointmentStatusBadge } from '@/src/shared/components/AppointmentStatusBadge';
import { PaginationBar } from '@/src/shared/components/pagination';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import { clinicalRequest, type ApiPage } from '@/src/shared/lib/clinical-api';
import { receptionButton, receptionError, receptionField } from './reception-ui';

export function AssistedPatientAccount({ patientId }: { patientId: number }) {
 const [hasAccount,setHasAccount]=useState<boolean|null>(null),[open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [statusRevision,setStatusRevision]=useState(0);const lock=useRef(false);
 useEffect(()=>{const c=new AbortController();clinicalRequest<{hasAccount:boolean}>('reception/patients/account-status',{patientId},c.signal).then(d=>{if(!c.signal.aborted)setHasAccount(d.hasAccount);}).catch(e=>{if(!c.signal.aborted)setError(receptionError(e));});return()=>c.abort();},[patientId,statusRevision]);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(lock.current)return;
  const form=e.currentTarget,data=new FormData(form);
  if(data.get('initialPassword')!==data.get('confirmation')){setError('Mật khẩu nhập lại chưa khớp.');return;}
  lock.current=true;setBusy(true);setError('');
  try{const d=await clinicalRequest<{email:string}>('reception/patients/create-account',{patientId,nationalId:data.get('nationalId'),email:data.get('email'),initialPassword:data.get('initialPassword'),identityConfirmed:data.get('identityConfirmed')==='on'});form.reset();setHasAccount(true);setOpen(false);setNotice(`Đã tạo tài khoản ${d.email} cho hồ sơ này. Bàn giao trực tiếp và hướng dẫn người bệnh đổi mật khẩu.`);}
  catch(e){setError(receptionError(e));}finally{lock.current=false;setBusy(false);}
 }
 return <section aria-label="Tài khoản trực tuyến" className="space-y-3 border-t border-slate-100 pt-3">{hasAccount===null?(!error&&<p>Đang kiểm tra tài khoản…</p>):hasAccount?<p className="text-sm text-emerald-800">Đã có tài khoản trực tuyến.</p>:<><p className="text-sm text-slate-600">Chưa có tài khoản trực tuyến. Có thể cấp sau khi đối chiếu giấy tờ.</p><button type="button" aria-expanded={open} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50" onClick={()=>setOpen(v=>!v)}>{open?'Đóng':'Cấp tài khoản truy cập'}</button></>}
 {open&&<form onSubmit={submit}><fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold">CCCD đối chiếu<input name="nationalId" required pattern="[0-9]{12}" maxLength={12} autoComplete="off" className={receptionField}/></label><label className="text-sm font-bold">Gmail bệnh nhân<input name="email" type="email" required maxLength={254} className={receptionField}/></label><label className="text-sm font-bold">Mật khẩu ban đầu<input name="initialPassword" type="password" required minLength={8} maxLength={255} autoComplete="new-password" className={receptionField}/></label><label className="text-sm font-bold">Nhập lại mật khẩu<input name="confirmation" type="password" required autoComplete="new-password" className={receptionField}/></label><label className="flex items-start gap-2 text-sm sm:col-span-2"><input name="identityConfirmed" required type="checkbox"/>Đã đối chiếu giấy tờ gốc và được người bệnh đồng ý tạo tài khoản cho chính họ.</label><button className={receptionButton}>{busy?'Đang tạo…':'Xác nhận tạo tài khoản'}</button></fieldset></form>}
 {error&&<div role="alert" className="space-y-2 text-sm text-rose-700"><p>{error}</p><button type="button" className="font-bold text-blue-700" disabled={busy} onClick={()=>{setError('');setHasAccount(null);setStatusRevision(v=>v+1);}}>Thử lại kiểm tra tài khoản</button></div>}{notice&&<p role="status" className="text-sm text-emerald-800">{notice}</p>}</section>;
}
interface Overdue {appointmentId:number;appointmentCode:string;patientName:string;appointmentDate:string;status:string}
export function ReceptionOverdue(){
 const [data,setData]=useState<ApiPage<Overdue>|null>(null),[page,setPage]=useState(0),[revision,setRevision]=useState(0),[error,setError]=useState(''),[selected,setSelected]=useState<Overdue|null>(null),[reason,setReason]=useState(''),[busy,setBusy]=useState(false);const lock=useRef(false);
 useEffect(()=>{const c=new AbortController();clinicalRequest<ApiPage<Overdue>>('reception/appointments/overdue/search',{pageable:{page,size:20}},c.signal).then(d=>{if(!c.signal.aborted){setData(d);setError('');}}).catch(e=>{if(!c.signal.aborted)setError(receptionError(e));});return()=>c.abort();},[page,revision]);
 async function close(e:FormEvent){e.preventDefault();if(!selected||lock.current)return;lock.current=true;setBusy(true);setError('');try{await clinicalRequest('reception/appointments/overdue/close',{appointmentId:selected.appointmentId,reason:reason.trim()});setSelected(null);setReason('');setPage(0);setRevision(v=>v+1);}catch(e){setError(receptionError(e));}finally{lock.current=false;setBusy(false);}}
 return <AdminListPanel appointmentListLayout title="Đối soát lịch quá hạn"  description="Chỉ đối soát lịch đã hết thời gian khám và chưa check-in. Lịch chưa phân khoa được đóng với lý do cơ sở chưa phân công; không quy thành bệnh nhân vắng."
   actions={error && <button type="button" disabled={busy} onClick={()=>{setData(null);setRevision(v=>v+1);}} className="min-h-11 rounded-lg border border-slate-300 px-3 text-sm font-semibold hover:border-slate-400">Thử lại</button>}>
 {error&&<p role="alert" className="px-5 py-3 text-rose-700">{error}</p>}
 <AdminTable stickyActions label="Lịch quá hạn cần đối soát" maxHeight="min(55dvh, 36rem)"><table className="w-full min-w-[800px] text-left mc-body"><thead className="text-slate-600"><tr>{['Bệnh nhân','Mã lịch hẹn','Ngày hẹn','Trạng thái','Thao tác'].map(label=><th scope="col" key={label} className="whitespace-nowrap px-4 py-3">{label}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">
 {!data&&!error&&<tr><td colSpan={5} className="p-10 text-center"><span role="status">Đang tải lịch…</span></td></tr>}
 {data?.content.map(a=><AdminDetailRow key={a.appointmentId} title="Chi tiết lịch quá hạn" disabled={busy} fields={[["Bệnh nhân",a.patientName],["Mã lịch hẹn",a.appointmentCode],["Ngày hẹn",formatDisplayDate(a.appointmentDate)],["Trạng thái",<AppointmentStatusBadge soft key="status" status={a.status}/>]]}>
 <td className="px-4 py-4 font-semibold">{a.patientName||'-'}</td><td className="px-4 py-4">{a.appointmentCode||'-'}</td><td className="px-4 py-4">{formatDisplayDate(a.appointmentDate)}</td><td className="px-4 py-4"><AppointmentStatusBadge soft status={a.status}/></td><td className="px-4 py-4 text-center"><AdminTableAction label="Đối soát và đóng lịch" icon={<ClipboardCheck/>} disabled={busy} onClick={()=>{setSelected(a);setReason('');}}/></td></AdminDetailRow>)}
 {data?.totalElements===0&&<tr><td colSpan={5} className="p-10 text-center text-slate-500">Không còn lịch quá hạn cần đối soát.</td></tr>}
 </tbody></table></AdminTable>
 {data&&<PaginationBar className="px-4 py-3" ariaLabel="Phân trang lịch quá hạn" currentPage={page+1} totalPages={data.totalPages} disabled={busy} onPrevious={()=>{setData(null);setPage(p=>p-1);}} onNext={()=>{setData(null);setPage(p=>p+1);}}/>}
 {selected&&<form onSubmit={close} className="space-y-3 rounded-xl border p-4"><p className="font-bold">{selected.appointmentCode}: {selected.status==='PENDING_SPECIALTY'?'Đóng lịch chưa được cơ sở phân công và thu hồi chỗ giữ':'Xác nhận bệnh nhân không đến, đóng lịch và thu hồi suất'}</p><label className="block text-sm font-bold">Lý do đối soát<textarea required maxLength={500} className={receptionField} value={reason} onChange={e=>setReason(e.target.value)}/></label><div className="flex gap-4"><button disabled={busy||!reason.trim()} className={receptionButton}>Xác nhận đóng lịch</button><button type="button" disabled={busy} onClick={()=>setSelected(null)}>Hủy</button></div></form>}</AdminListPanel>;
}
