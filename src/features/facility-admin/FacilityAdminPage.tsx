'use client';
import {HospitalArticles} from './components/HospitalArticles';
import {LabParameters, RankPrices} from './components/ClinicalSettings';
import {FacilityMedicines} from './components/FacilityMedicines';
import {ToastMessage} from '@/src/shared/components/ToastMessage';
import {AdminListPanel} from '@/src/shared/components/admin-table/AdminListPanel';
import {Building2} from 'lucide-react';

import {ClinicalAccountMenu} from '@/src/shared/components/layout/ClinicalAccountMenu';
import {WorkspaceLayout} from '@/src/shared/components/layout/WorkspaceLayout';

import {useCallback, useEffect, useRef, useState} from 'react';
import {useRouter} from 'next/navigation';
import {clearStoredAuthSession, getStoredAuthSession} from '../auth/auth-storage';
import {WorkScheduleScreen} from '../work-schedules/WorkScheduleScreen';
import {AdminApiError} from './api/admin-api-client';
import {facilityAdminApi} from './api/facility-admin-api';
import {medicalServiceAdminApi} from './api/medical-service-admin-api';
import {staffAdminApi} from './api/staff-admin-api';
import {AdminSidebar} from './components/AdminSidebar';
import {DashboardOverview} from './components/DashboardOverview';
import {EntityEditorModal} from './components/EntityEditorModal';
import {FacilityInfoView} from './components/FacilityInfoView';
import {ResourceListView} from './components/ResourceListView';
import {INITIAL_FACILITY,} from './data/facility-admin-data';
import type {
    AdminEntity,
    AdminSection,
    Department,
    EditorState,
    EntityKind,
    FacilityInfo,
    MedicalService,
    RankCatalogItem,
    Room,
    ServiceCategory,
    Specialty,
    SpecialtyCatalogItem,
    StaffAccount,
} from './types';

const SECTION_CONTENT: Record<AdminSection, { title: string }> = {
    articles: { title: 'Bài viết của cơ sở' },
    'rank-prices': { title: 'Giá khám theo trình độ' },
    'lab-parameters': { title: 'Chỉ số xét nghiệm' },
    medicines: { title: 'Thuốc của cơ sở' },
    overview: { title: 'Tổng quan cơ sở' },
    facility: { title: 'Thông tin cơ sở y tế' },
    'work-schedules': { title: 'Phân công lịch làm việc' },
    specialties: { title: 'Chuyên khoa' },
    rooms: { title: 'Phòng' },
    staff: { title: 'Tài khoản nhân viên' },
    services: { title: 'Dịch vụ khám & Bảng giá' },
};

const SECTION_TO_KIND: Partial<Record<AdminSection, EntityKind>> = {
    specialties: 'specialty',
    rooms: 'room',
    staff: 'staff',
    services: 'service',
};

type ToastState = { id?: number; type: 'success' | 'warning'; message: string } | null;

function replaceOrAppend<T extends { id: number }>(items: T[], next: T) {
    return items.some((item) => item.id === next.id)
        ? items.map((item) => (item.id === next.id ? next : item))
        : [next, ...items];
}

export function FacilityAdminPage({ sectionParam }: { sectionParam?: string } = {}) {
    const router = useRouter();
    const requestedSection = sectionParam === 'clinical-settings' ? 'rank-prices' : sectionParam;
    const activeSection: AdminSection = (Object.keys(SECTION_CONTENT) as AdminSection[]).find(section => section === requestedSection) ?? 'overview';
    const [authorized, setAuthorized] = useState(false);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [facility, setFacility] = useState<FacilityInfo>(INITIAL_FACILITY);
    const departments: Department[] = [];
    const [specialties, setSpecialties] = useState<Specialty[]>([]);
    const [specialtyCatalog, setSpecialtyCatalog] = useState<SpecialtyCatalogItem[]>([]);
    const [rooms, setRooms] = useState<Room[]>([]);
    const [staff, setStaff] = useState<StaffAccount[]>([]);
    const [rankCatalog, setRankCatalog] = useState<RankCatalogItem[]>([]);
    const [services, setServices] = useState<MedicalService[]>([]);
    const [serviceCategories, setServiceCategories] = useState<ServiceCategory[]>([]);
    const [editor, setEditor] = useState<EditorState | null>(null);
    const [toast, setToast] = useState<ToastState>(null);
    const [fetching, setLoading] = useState(true);
    const [loadedSection, setLoadedSection] = useState<AdminSection | null>(null);
    const loading = fetching || loadedSection !== activeSection;
    const loadRequest = useRef(0);
    const invalidateLoad = useCallback(() => { loadRequest.current++; }, []);
    const [loadError, setLoadError] = useState('');

    const navigateToSection = (section: AdminSection) => {
        if (section === activeSection) return;
        setEditor(null);
        setToast(null);
        const href = section === 'work-schedules'
            ? '/admin/facility/work-schedules'
            : section === 'overview'
                ? '/admin/facility'
                : `/admin/facility?section=${section}`;
        router.push(href);
    };

    const showToast = (nextToast: Exclude<ToastState, null>) => {
        setToast({...nextToast, id: Date.now()});

    };

    const loadFacilityData = useCallback(async () => {
        const request = ++loadRequest.current;
        setLoading(true);
        setLoadError('');
        try {
            const [hospital, specialtyItems, catalogItems, roomItems, staffItems, ranks, serviceItems, categories] = await Promise.all([
                facilityAdminApi.getHospital(),
                ['specialties', 'rooms', 'staff', 'services', 'articles'].includes(activeSection) ? facilityAdminApi.searchSpecialties() : Promise.resolve([]),
                activeSection === 'specialties' ? facilityAdminApi.searchSpecialtyCatalog() : Promise.resolve([]),
                activeSection === 'rooms' ? facilityAdminApi.searchRooms() : Promise.resolve([]),
                ['staff', 'rooms'].includes(activeSection) ? staffAdminApi.searchStaff() : Promise.resolve([]),
                ['staff', 'rank-prices'].includes(activeSection) ? staffAdminApi.searchRanks() : Promise.resolve([]),
                ['services', 'lab-parameters'].includes(activeSection) ? medicalServiceAdminApi.searchServices() : Promise.resolve([]),
                activeSection === 'services' ? medicalServiceAdminApi.searchCategories() : Promise.resolve([]),
            ]);
            if (request !== loadRequest.current) return;
            setFacility(hospital);
            setSpecialties(specialtyItems);
            setSpecialtyCatalog(catalogItems);
            setRooms(roomItems);
            setStaff(staffItems);
            setRankCatalog(ranks);
            setServices(serviceItems);
            setServiceCategories(categories);
        } catch (error) {
            if (request !== loadRequest.current) return;
            if (error instanceof AdminApiError && (error.status === 401 || error.status === 403)) {
                // Xóa phiên trước, nếu không trang đăng nhập sẽ chuyển ngược lại đây.
                clearStoredAuthSession();
                router.replace('/patient/login');
                return;
            }
            setLoadError(error instanceof Error ? error.message : 'Không thể tải dữ liệu quản trị cơ sở.');
        } finally {
            if (request === loadRequest.current) { setLoadedSection(activeSection); setLoading(false); }
        }
    }, [router, activeSection]);

    useEffect(() => {
        const authSession = getStoredAuthSession();
        if (!authSession?.roles.includes('HOSPITAL_ADMIN')) {
            router.replace('/patient/login');
            return;
        }
        const initialization = window.setTimeout(() => { setAuthorized(true); void loadFacilityData(); }, 0);
        return () => { window.clearTimeout(initialization); invalidateLoad(); };
    }, [loadFacilityData, router, invalidateLoad]);

    const getItems = (kind: EntityKind): AdminEntity[] => {
        if (kind === 'department') return departments;
        if (kind === 'specialty') return specialties;
        if (kind === 'room') return rooms;
        if (kind === 'staff') return staff;
        return services;
    };

    const getEditingEntity = () => {
        if (!editor?.id) return undefined;
        return getItems(editor.kind).find((item) => item.id === editor.id);
    };

    const saveEntity = async (entity: AdminEntity) => {
        const isEditing = entity.id > 0;

        if ('staffCode' in entity) {
            const saved = await staffAdminApi.saveStaff(entity);
            setStaff((items) => replaceOrAppend(items, saved));
        } else if ('price' in entity) {
            const saved = await medicalServiceAdminApi.saveService(entity);
            setServices((items) => replaceOrAppend(items, saved));
        } else if ('location' in entity) {
            const saved = await facilityAdminApi.saveRoom(entity);
            setRooms((items) => replaceOrAppend(items, saved));
        } else if ('specialtyId' in entity) {
            const saved = await facilityAdminApi.addSpecialty(entity.specialtyId);
            setSpecialties((items) => replaceOrAppend(items, saved));
        } else {
            throw new Error('Loại dữ liệu này không được backend hỗ trợ.');
        }

        setEditor(null);
        showToast({type: 'success', message: `Đã ${isEditing ? 'cập nhật' : 'thêm mới'} dữ liệu thành công.`});
    };

    const changeRoomStatus = async (id: number, active: boolean) => {
        const saved = await facilityAdminApi.changeRoomStatus(id, active);
        setRooms((items) => replaceOrAppend(items, saved));
    };

    const toggleEntity = async (kind: EntityKind, id: number) => {
        try {
            if (kind === 'specialty') {
                const target = specialties.find((item) => item.id === id);
                if (!target) return;
                const saved = await facilityAdminApi.changeSpecialtyStatus(id, !target.active);
                setSpecialties((items) => replaceOrAppend(items, saved));
            } else if (kind === 'room') {
                const target = rooms.find((item) => item.id === id);
                if (!target) return;
                await changeRoomStatus(id, !target.active);
            } else if (kind === 'staff') {
                const target = staff.find((item) => item.id === id);
                if (!target) return;
                if (target.roles.includes('HOSPITAL_ADMIN')) {
                    showToast({type: 'warning', message: 'Không được khóa hoặc vô hiệu hóa tài khoản quản trị cơ sở.'});
                    return;
                }
                if (target.status === 'DEACTIVATED') {
                    showToast({
                        type: 'warning',
                        message: 'Nhân viên đã nghỉ việc không thể kích hoạt lại theo quy định backend.'
                    });
                    return;
                }
                const saved = await staffAdminApi.changeStaffStatus(id, target.active ? 'LOCKED' : 'ACTIVE');
                setStaff((items) => replaceOrAppend(items, saved));
            } else {
                const target = services.find((item) => item.id === id);
                if (!target) return;
                const saved = await medicalServiceAdminApi.changeServiceStatus(id, !target.active);
                setServices((items) => replaceOrAppend(items, saved));
            }
            showToast({type: 'success', message: 'Đã cập nhật trạng thái hoạt động.'});
        } catch (error) {
            showToast({
                type: 'warning',
                message: error instanceof Error ? error.message : 'Không thể cập nhật trạng thái.'
            });
        }
    };

    const saveFacility = async (nextFacility: FacilityInfo) => {
        const saved = await facilityAdminApi.updateHospital(nextFacility);
        setFacility(saved);
        showToast({type: 'success', message: 'Đã lưu thông tin cơ sở y tế.'});
        return saved;
    };

    const uploadLogo = async (file: File) => {
        const uploaded = await facilityAdminApi.uploadLogo(file);
        setFacility((current) => ({...current, logoObjectKey: uploaded.objectKey, logoUrl: uploaded.url}));
        showToast({type: 'success', message: 'Đã cập nhật logo cơ sở.'});
        return uploaded.url;
    };

    const handleLogout = () => {
        clearStoredAuthSession();
        router.replace('/patient/login');
    };

    const currentContent = SECTION_CONTENT[activeSection];
    const currentKind = SECTION_TO_KIND[activeSection];
    const containedList = Boolean(currentKind) || ['lab-parameters', 'medicines'].includes(activeSection) || activeSection === 'articles' || activeSection === 'work-schedules';

    return (
        <>
            <WorkspaceLayout
                workspace="Quản trị cơ sở" section={currentContent.title} contained={containedList}
                sidebar={<AdminSidebar
                    activeSection={activeSection}
                    facility={facility}
                    mobileOpen={mobileNavOpen}
                    onCloseMobile={() => setMobileNavOpen(false)}
                    onLogout={handleLogout}
                    onOpenMobile={() => setMobileNavOpen(true)}
                    onSelect={navigateToSection}
                />}
                headerActions={<>
                    <ClinicalAccountMenu/>
                </>}
            >
                {loadError && <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><p>{loadError}</p><button type="button" disabled={loading} onClick={() => void loadFacilityData()} className="mt-2 min-h-11 font-semibold underline">Thử lại</button></div>}
                <fieldset disabled={!authorized || loading || Boolean(loadError)} inert={!authorized || loading || Boolean(loadError)} className="contents">
                {activeSection === 'overview' &&
                    <DashboardOverview enabled={authorized} departments={departments} onNavigate={navigateToSection} rooms={rooms}
                                       services={services} specialties={specialties} staff={staff}/>}
                {activeSection === 'facility' &&
                    <AdminListPanel headingLevel="h1" title={currentContent.title}
                                    description="Thông tin nhận diện, giờ làm việc và chính sách đặt khám của cơ sở."
                                    icon={<Building2 className="size-5"/>}>
                        <FacilityInfoView loading={loading} facility={facility} onSave={saveFacility}
                                          onSaveFailure={message => showToast({type: 'warning', message})}
                                          onUploadLogo={uploadLogo}/>
                    </AdminListPanel>}
                {activeSection === 'articles' && <HospitalArticles enabled={authorized} specialties={specialties}/>}
                {activeSection === 'rank-prices' && <h1 className="mb-4 shrink-0 mc-page-title font-bold text-slate-900">{currentContent.title}</h1>}
                {activeSection === 'rank-prices' && <RankPrices enabled={authorized && !loading} ranks={rankCatalog}/>}
                {activeSection === 'lab-parameters' && <LabParameters services={services}/>}
                {activeSection === 'medicines' && <FacilityMedicines enabled={authorized}/>}
                {activeSection === 'work-schedules' && <WorkScheduleScreen enabled={authorized}/>}
                {currentKind && (
                    <ResourceListView
                        enabled={authorized} bootstrapLoading={loading}
                        key={currentKind}
                        defaultSlotMinutes={facility.slotMinutes}
                        departments={departments}
                        specialties={specialties}
                        items={getItems(currentKind)}
                        kind={currentKind}
                        onAdd={(kind) => setEditor({kind})}
                        onEdit={(kind, id) => setEditor({kind, id})}
                        onToggle={toggleEntity}
                        staff={staff}
                    />
                )}
                </fieldset>
            </WorkspaceLayout>

            {editor && (
                <EntityEditorModal
                    departments={departments}
                    entity={getEditingEntity()}
                    kind={editor.kind}
                    onClose={() => setEditor(null)}
                    onRoomStatusChange={changeRoomStatus}
                    onSave={saveEntity}
                    rankCatalog={rankCatalog}
                    serviceCategories={serviceCategories}
                    specialties={specialties}
                    specialtyCatalog={specialtyCatalog.filter((catalogItem) => !specialties.some((item) => item.specialtyId === catalogItem.id))}
                />
            )}

            {toast && <ToastMessage key={toast.id} message={toast.message} tone={toast.type}
                                    onDismiss={() => setToast(null)}/>}
        </>
    );
}

export {FacilityAdminPage as FacilityAdminScreen};
