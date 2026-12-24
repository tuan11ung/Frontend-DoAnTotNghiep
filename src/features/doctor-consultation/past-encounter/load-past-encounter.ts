import { clinicalRequest, ClinicalApiError } from '@/src/shared/lib/clinical-api';
import { consultationApi, type EncounterDetail } from '../api/consultation-api';
import { resultEncounter, resultRecord, resultPrescription, type ResultPrescription } from '@/src/features/patient-results/api/encounter-mapper';
import { resultService } from '@/src/features/patient-results/api/result-service';
import type { ResultPatient } from '@/src/features/patient-results/models/types/patient-results.types';

export async function loadPastEncounter(detail:EncounterDetail, signal:AbortSignal) {
  const [profile,orders]=await Promise.all([
    consultationApi.patient(detail.patientId,signal),
    consultationApi.orders(detail.encounterId,signal,detail.patientId),
  ]);
  if(profile.id!==detail.patientId)throw Error('Hồ sơ không thuộc bệnh nhân đang xem.');
  const encounter=resultEncounter(detail);
  encounter.record=resultRecord(detail);
  if(orders.some(o=>o.encounterId!==detail.encounterId || o.patientId!==detail.patientId))throw Error('Chỉ định không thuộc phiên khám đang xem.');
  // Tab Cận lâm sàng hiện cả phiếu đã hủy, mới nhất trước, giống bên bệnh nhân.
  const sortedOrders=[...orders].sort((left,right)=>right.orderedDate.localeCompare(left.orderedDate));
  const active=sortedOrders.filter(o=>o.status!=='CANCELLED');
  encounter.cancelledServiceCount=sortedOrders.length-active.length;
  for(let offset=0;offset<active.length;offset+=5){
    const services=await Promise.all(active.slice(offset,offset+5).map(async order=>{
      if(order.status!=='COMPLETED')return resultService(order);
      const report=await consultationApi.order(order.id,signal);
      if(report.order.id!==order.id || report.order.encounterId!==detail.encounterId || report.order.patientId!==detail.patientId)throw Error('Phiếu không thuộc phiên khám đang xem.');
      return resultService(order,report);
    }));
    encounter.services.push(...services);
  }
  let medicines: ReturnType<typeof resultPrescription> = [];
  let note: string | null | undefined;
  try {
    const prescription=await clinicalRequest<ResultPrescription>('prescriptions/detail',{encounterId:detail.encounterId},signal);
    medicines=resultPrescription(prescription);
    encounter.record.prescriptions=medicines;
    note=prescription.note;
  }catch(e){if(!(e instanceof ClinicalApiError) || e.status!==404)throw e;}
  const patient:ResultPatient={id:String(profile.id),name:profile.fullName,relationship:'Người bệnh đang điều trị',nationalId:profile.maskedNationalId,initials:profile.fullName.split(/\s+/).slice(-2).map(w=>w[0]).join(''),birthYear:Number(profile.dob?.slice(0,4) || 0),birthDate:profile.dob,gender:profile.gender==='MALE'?'Nam':profile.gender==='FEMALE'?'Nữ':'Khác'};
  return {encounter,patient,orders:sortedOrders,prescription:{medicines,note}};
}
