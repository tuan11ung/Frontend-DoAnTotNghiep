'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { BookingApiError, bookingApi } from '../api/booking-api';
import { serviceBookingApi, type ServiceRank } from '../api/service-booking-api';
import { chooseInitialPatientId, errorMessage, findRankId, readInitialMode } from '../models/booking-rules';
import type { DoctorQualification } from '../models/doctor-qualification';
import type { BookingHospital, BookingPatientProfile } from '../models/types/appointment-booking.types';
import type { BookingMode } from '../types';
import { loadBookingData } from './load-booking-data';

/** Chuyên khoa hiển thị trong dropdown; hai hình thức khám trả về hai kiểu khác nhau nên đổi về một kiểu chung. */
export interface BookingSpecialtyItem {
  specialtyId: number;
  name: string;
}

/** Danh sách chuyên khoa đã tải, kèm cơ sở và hình thức khám mà nó thuộc về. */
interface LoadedSpecialties {
  hospitalId: number;
  insurance: boolean;
  items: BookingSpecialtyItem[];
  error?: string;
}

/** Chuyên khoa của cơ sở theo hình thức khám: BHYT và theo yêu cầu gọi hai API khác nhau. */
async function loadSpecialties(hospitalId: number, insurance: boolean, signal: AbortSignal): Promise<BookingSpecialtyItem[]> {
  const items: BookingSpecialtyItem[] = [];
  if (insurance) {
    const insuranceSpecialties = await bookingApi.specialties(hospitalId, signal);
    for (const item of insuranceSpecialties) {
      items.push({ specialtyId: item.specialtyId, name: item.specialtyName });
    }
    return items;
  }
  const serviceSpecialties = await serviceBookingApi.specialties(hospitalId, signal);
  for (const item of serviceSpecialties) {
    items.push({ specialtyId: item.specialtyId, name: item.name });
  }
  return items;
}

/**
 * Các lựa chọn của form đặt khám: người khám, hình thức, cơ sở, chuyên khoa, trình độ bác sĩ,
 * cùng dữ liệu tải về cho các ô đó. Hàm select trả về true khi lựa chọn thật sự đổi.
 */
export function useBookingOptions() {
  const params = useSearchParams();
  const requestedHospital = params.get('hospitalId');
  // Chuyên khoa do chatbot hoặc trang bác sĩ gợi ý; chỉ chọn sẵn một lần.
  const requestedSpecialty = params.get('specialtyId');
  const requestedSpecialtyUsed = useRef(false);

  const [mode, setMode] = useState<BookingMode | null>(() => readInitialMode(params.get('mode')));
  const [bootstrap, setBootstrap] = useState<{ loaded: boolean; profiles: BookingPatientProfile[]; hospitals: BookingHospital[]; error?: string; auth?: boolean }>({
    loaded: false, profiles: [], hospitals: [],
  });
  const [revision, setRevision] = useState(0);
  const [patientId, setPatientId] = useState<number | null>(null);
  const [hospitalId, setHospitalId] = useState<number | null>(null);
  const [specialtyId, setSpecialtyId] = useState<number | 'unknown' | null>(null);
  const [qualification, setQualification] = useState<DoctorQualification | null>(null);
  const [specialties, setSpecialties] = useState<LoadedSpecialties | null>(null);
  const [ranks, setRanks] = useState<{ items: ServiceRank[]; error?: string } | null>(null);

  const insurance = mode === 'bhyt';
  const patient = bootstrap.profiles.find((item) => item.id === patientId);
  const hospital = bootstrap.hospitals.find((item) => item.id === hospitalId);

  // Danh sách chuyên khoa đang giữ có thể còn là của cơ sở hoặc hình thức khám chọn trước đó.
  let specialtyList: BookingSpecialtyItem[] = [];
  let specialtyError: string | undefined;
  let specialtiesLoading = hospitalId !== null;
  if (specialties && specialties.hospitalId === hospitalId && specialties.insurance === insurance) {
    specialtyList = specialties.items;
    specialtyError = specialties.error;
    specialtiesLoading = false;
  }
  const specialty = specialtyList.find((item) => item.specialtyId === specialtyId);
  const pendingSpecialty = specialtyId === 'unknown';
  let specialtyName: string | undefined;
  if (pendingSpecialty) {
    specialtyName = 'Không rõ';
  } else if (specialty) {
    specialtyName = specialty.name;
  }
  // Id gửi lên BE; "Không rõ" nghĩa là chờ lễ tân phân khoa nên gửi null.
  let selectedSpecialty: number | null = null;
  if (typeof specialtyId === 'number') {
    selectedSpecialty = specialtyId;
  }

  // Trình độ bác sĩ chỉ có ở khám theo yêu cầu.
  const needsQualification = mode === 'demand';
  let rankId: number | null = null;
  let qualificationAvailable = true;
  if (needsQualification && ranks) {
    rankId = findRankId(ranks.items, qualification);
    // Chỉ báo "chưa có lịch cho trình độ này" khi danh mục đã tải thành công.
    qualificationAvailable = ranks.error !== undefined || rankId !== null;
  }

  // Lịch chỉ mở khi đã chọn đủ các mục phía trước.
  const hasMode = mode !== null;
  const hasHospital = hospital !== undefined;
  const hasSpecialty = specialtyName !== undefined;
  const hasQualification = !needsQualification || rankId !== null;
  const scheduleReady = hasMode && hasHospital && hasSpecialty && hasQualification;

  // Tải hồ sơ người khám và danh sách cơ sở.
  useEffect(() => {
    const controller = new AbortController();
    loadBookingData(controller.signal).then((data) => {
      if (controller.signal.aborted) {
        return;
      }
      if (data.profiles.length === 0) {
        setBootstrap({ loaded: true, profiles: [], hospitals: [], error: 'Chưa có hồ sơ người khám. Vui lòng tạo hồ sơ trước khi đặt khám.' });
        return;
      }
      setBootstrap({ loaded: true, profiles: data.profiles, hospitals: data.hospitals });
      setPatientId((currentId) => chooseInitialPatientId(data.profiles, currentId));
      const requested = data.hospitals.find((item) => String(item.id) === requestedHospital);
      if (requested) {
        setHospitalId(requested.id);
      } else {
        setHospitalId(null);
      }
    }).catch((caught: unknown) => {
      if (controller.signal.aborted) {
        return;
      }
      const unauthorized = caught instanceof BookingApiError && caught.status === 401;
      setBootstrap({ loaded: true, profiles: [], hospitals: [], auth: unauthorized, error: errorMessage(caught, 'Không thể tải dữ liệu đặt khám.') });
    });
    return () => controller.abort();
  }, [requestedHospital, revision]);

  // Tải chuyên khoa khi đổi cơ sở hoặc đổi hình thức khám.
  useEffect(() => {
    if (hospitalId === null) {
      return;
    }
    const controller = new AbortController();
    loadSpecialties(hospitalId, insurance, controller.signal).then((items) => {
      if (controller.signal.aborted) {
        return;
      }
      setSpecialties({ hospitalId, insurance, items });
      const suggested = items.find((item) => String(item.specialtyId) === requestedSpecialty);
      if (!requestedSpecialtyUsed.current && suggested) {
        requestedSpecialtyUsed.current = true;
        setSpecialtyId(suggested.specialtyId);
      } else if (!requestedSpecialtyUsed.current && requestedSpecialty === 'unknown') {
        requestedSpecialtyUsed.current = true;
        setSpecialtyId('unknown');
      } else {
        // Đổi hình thức khám: giữ chuyên khoa đang chọn nếu hình thức mới cũng có, không thì bỏ chọn.
        setSpecialtyId((currentId) => {
          if (currentId === 'unknown') {
            return currentId;
          }
          const stillAvailable = items.some((item) => item.specialtyId === currentId);
          if (stillAvailable) {
            return currentId;
          }
          return null;
        });
      }
    }).catch((caught: unknown) => {
      if (!controller.signal.aborted) {
        setSpecialties({ hospitalId, insurance, items: [], error: errorMessage(caught, 'Không thể tải chuyên khoa.') });
      }
    });
    return () => controller.abort();
  }, [hospitalId, insurance, requestedSpecialty, revision]);

  // Danh mục trình độ bác sĩ, chỉ cần khi khám theo yêu cầu.
  useEffect(() => {
    if (!needsQualification) {
      return;
    }
    const controller = new AbortController();
    serviceBookingApi.ranks(controller.signal).then((items) => {
      if (!controller.signal.aborted) {
        setRanks({ items });
      }
    }).catch((caught: unknown) => {
      if (!controller.signal.aborted) {
        setRanks({ items: [], error: errorMessage(caught, 'Không thể tải danh mục trình độ.') });
      }
    });
    return () => controller.abort();
  }, [needsQualification, revision]);

  function selectPatient(id: string): boolean {
    if (Number(id) === patientId) {
      return false;
    }
    setPatientId(Number(id));
    return true;
  }

  function selectMode(value: BookingMode): boolean {
    if (value === mode) {
      return false;
    }
    setMode(value);
    return true;
  }

  function selectHospital(id: number): boolean {
    if (id === hospitalId) {
      return false;
    }
    setHospitalId(id);
    setSpecialtyId(null);
    return true;
  }

  function selectSpecialty(id: number | 'unknown'): boolean {
    if (id === specialtyId) {
      return false;
    }
    setSpecialtyId(id);
    return true;
  }

  function selectQualification(value: DoctorQualification): boolean {
    if (value === qualification) {
      return false;
    }
    setQualification(value);
    return true;
  }

  function retryBootstrap() {
    setRevision((value) => value + 1);
  }

  return {
    bootstrap, mode, insurance, patient, hospital, hospitalId, specialtyId, specialtyList, specialtyName,
    specialtyError, specialtiesLoading, pendingSpecialty, selectedSpecialty,
    needsQualification, qualification, qualificationAvailable, rankId, ranks: ranks?.items ?? [],
    hasMode, hasHospital, hasSpecialty, hasQualification, scheduleReady,
    selectPatient, selectMode, selectHospital, selectSpecialty, selectQualification, retryBootstrap,
  };
}
