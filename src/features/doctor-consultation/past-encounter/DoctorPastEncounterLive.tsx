'use client';
import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { consultationApi, resolveDoctorPatientId, type EncounterDetail, type ClinicalAllergy } from '../api/consultation-api';
import { useSearchParams } from 'next/navigation';
import { loadPastEncounter } from './load-past-encounter';
import { EncounterDetail as SharedEncounterDetail } from '@/src/features/patient-results/components/EncounterDetail';
import { ServiceResultViewer } from '@/src/features/patient-results/components/ServiceResultViewer';
import { VisitBackButton } from '@/src/features/patient-results/components/VisitBackButton';
import { VisitProfileBadge } from '@/src/features/patient-results/components/VisitProfileBadge';
import { resultPanel, resultsContentWidth, visitDetailWidth } from '@/src/features/patient-results/components/patient-result-styles';
import type { ResultDetailOptions } from '@/src/features/patient-results/models/types/patient-results.types';
import { PageHeader } from '@/src/shared/components/layout/PageHeader';
import { LiveAllergyAlert } from '../components/LiveAllergyAlert';

export function DoctorPastEncounterLive({ currentId, historyId, requestedPatientId }: { currentId: number; historyId: number; requestedPatientId: number }) {
  return <PastEncounterWorkspace key={`${currentId}:${historyId}:${requestedPatientId}`} currentId={currentId} historyId={historyId} requestedPatientId={requestedPatientId}/>;
}
function PastEncounterWorkspace({ currentId, historyId, requestedPatientId }: { currentId: number; historyId: number; requestedPatientId: number }) {
  const query=useSearchParams();
  const [record,setRecord]=useState<({detail:EncounterDetail;allergies:ClinicalAllergy[]} & Awaited<ReturnType<typeof loadPastEncounter>>)|null>(null);
  const [error, setError] = useState('');
  const [revision, retry] = useState(0);
  useEffect(() => {
    let controller:AbortController|null=null;
    let disposed=false;
    async function verify(){
      controller?.abort();
      const request=new AbortController();controller=request;
      try {
        if(!Number.isSafeInteger(currentId) || currentId<=0 || !Number.isSafeInteger(historyId) || historyId<=0)throw Error('Mã lượt khám không hợp lệ.');
        const patientId=requestedPatientId>0 ? requestedPatientId : await resolveDoctorPatientId(currentId,request.signal);
        const current=await consultationApi.detail(currentId,patientId,request.signal);
        if(current.status!=='IN_PROGRESS')throw Error('Lượt khám đã đóng. Quyền xem hồ sơ điều trị không còn mở.');
        const [detail,allergies]=await Promise.all([consultationApi.detail(historyId,patientId,request.signal),consultationApi.allergies(patientId,request.signal)]);
        if(detail.patientId!==patientId || detail.encounterId!==historyId)throw Error('Bệnh án không thuộc hồ sơ đang xem.');
        const content=await loadPastEncounter(detail,request.signal);
        if(!disposed && !request.signal.aborted){setRecord({detail,allergies,...content});setError('');}
      }catch(e){
        if(!disposed && !request.signal.aborted){setRecord(null);setError(e instanceof Error?e.message:'Không thể xác nhận quyền xem bệnh án.');}
      }
    }
    const visible=()=>{if(document.visibilityState==='visible')void verify();};
    void verify();
    const timer=setInterval(()=>void verify(),15000);
    window.addEventListener('focus',verify);window.addEventListener('pageshow',verify);
    document.addEventListener('visibilitychange',visible);
    return ()=>{disposed=true;controller?.abort();clearInterval(timer);window.removeEventListener('focus',verify);window.removeEventListener('pageshow',verify);document.removeEventListener('visibilitychange',visible);};
  }, [currentId, historyId, requestedPatientId, revision]);

  let backHref = '/doctor/queue';
  let patientId = requestedPatientId;
  if (record) {
    patientId = record.detail.patientId;
    backHref = `/doctor/encounters/${currentId}?patientId=${patientId}`;
  }
  function href(options?: ResultDetailOptions) {
    const params=new URLSearchParams({patientId:String(patientId)});
    for(const [key,value] of Object.entries(options || {}))if(value)params.set(key,value);
    return `/doctor/encounters/${currentId}/history/${historyId}?${params}`;
  }

  const serviceId=query.get('service');
  const isReport = record !== null && serviceId !== null;
  let allergy: ReactNode = null;
  if (record) allergy = <LiveAllergyAlert allergies={record.allergies}/>;

  let title = 'Chi tiết lần khám';
  let width = visitDetailWidth;
  let titleBadge: ReactNode = null;
  let description: string | undefined;
  if (isReport) {
    title = 'Phiếu kết quả cận lâm sàng';
    width = resultsContentWidth;
    description = record.patient.name;
  } else if (record) {
    titleBadge = <VisitProfileBadge name={record.patient.name} />;
  }

  let screen: ReactNode;
  if (error) {
    screen = <section role="alert" className={`${resultPanel} space-y-3 p-5 text-sm text-rose-700`}><h2 className="font-bold">Không thể mở phiên khám cũ</h2><p>{error}</p><button type="button" className="font-bold underline" onClick={()=>retry(n=>n+1)}>Kiểm tra lại quyền truy cập</button></section>;
  } else if (!record) {
    screen = <p role="status">Đang tải bệnh án theo quyền truy cập…</p>;
  } else if (serviceId === null) {
    screen = <SharedEncounterDetail encounter={record.encounter} patient={record.patient} mode="doctor" href={href} records={{ orders: record.orders, prescription: record.prescription }}/>;
  } else {
    const service = record.encounter.services.find(item => item.id === serviceId);
    const order = record.orders.find(item => String(item.id) === serviceId);
    if (service && order) {
      screen = <ServiceResultViewer key={service.id} service={service} encounter={record.encounter} patient={record.patient} backHref={href({tab:'services'})} imageHeader={allergy}
        orderDates={{ ordered: order.orderedDate, completed: order.completedDate }}/>;
    } else {
      screen = <section role="alert" className={`${resultPanel} p-5`}><h2>Phiếu không thuộc phiên khám này</h2><Link href={href({tab:'services'})}>Về danh sách dịch vụ</Link></section>;
    }
  }

  return <main className="min-h-screen">
    <PageHeader tone="plain" accent title={title} description={description} titleBadge={titleBadge} widthClassName={width} />
    <div className={`${width} space-y-5 py-6 sm:py-8`}>
      {allergy}
      {screen}
      {!isReport && <VisitBackButton href={backHref} label="Quay lại lượt khám đang điều trị" />}
    </div>
  </main>;
}
