'use client';
import { ToastMessage } from '@/src/shared/components/ToastMessage';

import { ClinicalAccountMenu } from '@/src/shared/components/layout/ClinicalAccountMenu';
import { WorkspaceLayout } from '@/src/shared/components/layout/WorkspaceLayout';

import { formatDisplayDate } from '@/src/shared/utils/date-format';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CalendarDays, X } from 'lucide-react';
import { logoutAccount } from '../auth/api/auth-api';
import { clearStoredAuthSession, getStoredAuthSession } from '../auth/auth-storage';
import {
  activateHospital,
  changeArticlePublication,
  changeServiceCategoryStatus,
  createHospital,
  createHospitalAdmin,
  deleteRank,
  deleteSpecialty,
  exportSystemLogs,
  getArticleDetail,
  getHospitalDetail,
  saveArticle,
  saveIcd10,
  saveIngredient,
  saveMedicine,
  saveRank,
  saveServiceCategory,
  saveSpecialty,
  searchArticles,
  searchHospitals,
  searchIcd10,
  searchIngredients,
  searchMedicines,
  searchRanks,
  searchServiceCategories,
  searchSpecialties,
  searchSystemLogs,
  suspendHospital,
  updateHospital,
  uploadArticleThumbnail,
  type SystemLogFilters,
} from './api/system-admin-api';
import { SystemAdminApiError } from './api/system-admin-client';
import { SystemAdminSidebar } from './components/SystemAdminSidebar';
import { SystemEditorModal } from './components/SystemEditorModal';
import { SystemLogView } from './components/SystemLogView';
import { SystemOverview } from './components/SystemOverview';
import { SystemResourceView } from './components/SystemResourceView';
import type {
  ArticleItem,
  EditableSection,
  EditorState,
  HospitalSummary,
  HospitalAdminFormValues,
  IngredientItem,
  MedicineItem,
  PageResponse,
  RankItem,
  ServiceCategoryItem,
  SpecialtyItem,
  ResourceSection,
  SystemDashboardStats,
  SystemLogItem,
  SystemResource,
  SystemSection,
} from './types';

interface PaginationInfo {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

const EMPTY_PAGINATION: PaginationInfo = { page: 0, size: 20, totalElements: 0, totalPages: 0 };

const EMPTY_RESOURCE_PAGINATION: Record<ResourceSection, PaginationInfo> = {
  hospitals: { ...EMPTY_PAGINATION },
  specialties: { ...EMPTY_PAGINATION },
  'service-categories': { ...EMPTY_PAGINATION },
  ranks: { ...EMPTY_PAGINATION },
  icd10: { ...EMPTY_PAGINATION },
  ingredients: { ...EMPTY_PAGINATION },
  medicines: { ...EMPTY_PAGINATION },
  articles: { ...EMPTY_PAGINATION },
};

const SECTION_TITLES: Record<SystemSection, string> = {
  overview: 'Tổng quan hệ thống',
  hospitals: 'Cơ sở y tế',
  specialties: 'Chuyên khoa',
  'service-categories': 'Nhóm dịch vụ',
  ranks: 'Trình độ bác sĩ',
  icd10: 'Mã bệnh ICD-10',
  ingredients: 'Hoạt chất',
  medicines: 'Danh mục thuốc',
  articles: 'Bài viết sức khỏe',
  'system-logs': 'Nhật ký hệ thống',
};

const EMPTY_RESOURCES: Record<ResourceSection, SystemResource[]> = {
  hospitals: [],
  specialties: [],
  'service-categories': [],
  ranks: [],
  icd10: [],
  ingredients: [],
  medicines: [],
  articles: [],
};

const EMPTY_STATS: SystemDashboardStats = {
  hospitals: 0,
  activeHospitals: 0,
  specialties: 0,
  medicines: 0,
  publishedArticles: 0,
  recentLogs: 0,
};

const PREVIEW_HOSPITALS: HospitalSummary[] = [
  { id: 1, code: 'BV-DEMO-01', name: 'Bệnh viện mẫu A', level: 'PROVINCIAL', province: 'Hà Nội', status: 'ACTIVE' },
  { id: 2, code: 'BV-DEMO-02', name: 'Bệnh viện mẫu B', level: 'DISTRICT', province: 'Đà Nẵng', status: 'SUSPENDED' },
];

export function SystemAdminPage({ preview = false }: { preview?: boolean }) {
  return preview ? <HospitalAdminPreview /> : <SystemAdminLiveScreen />;
}

function HospitalAdminPreview() {
  const [hospital, setHospital] = useState<HospitalSummary | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const unavailable = () => setNotice('Bản xem trước này dành cho thao tác cấp tài khoản quản trị tại từng bệnh viện.');

  const submit = async (values: HospitalAdminFormValues) => {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 500));
    setNotice(`Xem trước thành công: ${values.corporateEmail} tại ${hospital?.name}. Chưa tạo tài khoản thực tế.`);
    setHospital(null);
  };

  return (
    <WorkspaceLayout
      contained
      workspace="Quản trị hệ thống · Xem trước"
      section={SECTION_TITLES.hospitals}
      sidebar={<SystemAdminSidebar activeSection="hospitals" mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} onLogout={unavailable} onOpenMobile={() => setMobileOpen(true)} onSelect={unavailable} />}
    >
      <p className="mb-5 shrink-0 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 mc-body text-blue-800">Dữ liệu mẫu. Chọn “Cấp tài khoản quản trị” tại bệnh viện đang hoạt động để xem form và thử thao tác.</p>
      <SystemResourceView section="hospitals" items={PREVIEW_HOSPITALS} loading={false} page={0} size={20} totalElements={PREVIEW_HOSPITALS.length} totalPages={1}
        onCreateHospitalAdmin={(item) => { if (item.status === 'ACTIVE') { setNotice(''); setHospital(item); } }}
        onAdd={unavailable} onEdit={unavailable} onToggle={unavailable}
        onPageChange={unavailable} onPageSizeChange={unavailable} />
      {<ToastMessage message={notice} onDismiss={()=>setNotice('')}/>}
      {hospital && <SystemEditorModal key={hospital.id} mode="hospital-admin" hospital={hospital} preview onClose={() => setHospital(null)} onCreateHospitalAdmin={submit} />}
    </WorkspaceLayout>
  );
}

function SystemAdminLiveScreen() {
  const deletingRank = useRef(false);
  const deletingSpecialty = useRef(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const loadedSections = useRef(new Set<SystemSection>());
  const resourceFilters = useRef<Partial<Record<ResourceSection, { keyword: string; status: 'ALL' | 'ACTIVE' | 'INACTIVE' }>>>({});
  const resourceRequests = useRef<Partial<Record<SystemSection, number>>>({});
  const [ready, setReady] = useState(false);
  const sectionParam = searchParams.get('section');
  const [activeSection, setActiveSection] = useState<SystemSection>(() =>
    sectionParam && sectionParam in SECTION_TITLES ? sectionParam as SystemSection : 'overview'
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resources, setResources] = useState(EMPTY_RESOURCES);
  const [logs, setLogs] = useState<SystemLogItem[]>([]);
  const [resourcePagination, setResourcePagination] = useState(EMPTY_RESOURCE_PAGINATION);
  const [logPagination, setLogPagination] = useState<PaginationInfo>({ ...EMPTY_PAGINATION });
  const [logFilters, setLogFilters] = useState<SystemLogFilters>({});
  const [stats, setStats] = useState(EMPTY_STATS);
  const [overviewLoaded, setOverviewLoaded] = useState(false);
  const [loadingSection, setLoadingSection] = useState<SystemSection | null>(null);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [listFailures, setListFailures] = useState<Partial<Record<SystemSection, { message: string; retry: () => void }>>>({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');

  const selectSection = useCallback((section: SystemSection) => {
    setActiveSection(section);
    const params = new URLSearchParams(searchParams.toString());
    if (section === 'overview') params.delete('section');
    else params.set('section', section);
    const query = params.toString();
    router.replace(query ? `?${query}` : '?', { scroll: false });
  }, [router, searchParams]);

  const handleError = useCallback((caught: unknown) => {
    if (caught instanceof SystemAdminApiError && (caught.status === 401 || caught.status === 403)) {
      // Xóa phiên trước, nếu không trang đăng nhập sẽ chuyển ngược lại đây.
      clearStoredAuthSession();
      router.replace('/patient/login');
      return;
    }
    setError(caught instanceof Error ? caught.message : 'Không thể tải dữ liệu quản trị hệ thống.');
  }, [router]);

  const handleActionError = useCallback((caught: unknown) => {
    if (caught instanceof SystemAdminApiError && (caught.status === 401 || caught.status === 403)) {
      // Xóa phiên trước, nếu không trang đăng nhập sẽ chuyển ngược lại đây.
      clearStoredAuthSession();
      router.replace('/patient/login');
      return;
    }
    setActionError(caught instanceof Error ? caught.message : 'Không thể xử lý yêu cầu. Vui lòng thử lại.');
  }, [router]);

  const setSectionData = useCallback((section: ResourceSection, response: PageResponse<SystemResource>) => {
    setResources((current) => ({ ...current, [section]: response.content }));
    setResourcePagination((current) => ({
      ...current,
      [section]: {
        page: response.page,
        size: response.size,
        totalElements: response.totalElements,
        totalPages: response.totalPages,
      },
    }));
    loadedSections.current.add(section);
  }, []);

  const loadSection = useCallback(async (section: SystemSection, force = false, page = 0, size = EMPTY_PAGINATION.size, filtersForLogs: SystemLogFilters = {}) => {
    if (!force && section === 'system-logs' && loadedSections.current.has(section)) return;
    setLoadingSection(section);
    setError('');
    const request = (resourceRequests.current[section] ?? 0) + 1;
    resourceRequests.current[section] = request;
    setListFailures(current => ({ ...current, [section]: undefined }));
    const pageable = { page, size, sortDirection: 'ASC' as const };
    try {
      if (section !== 'overview' && section !== 'system-logs') {
        const filters = resourceFilters.current[section] ?? { keyword: '', status: 'ALL' };
        const active = filters.status === 'ALL' ? null : filters.status === 'ACTIVE';
        const search = () => {
          switch (section) {
            case 'hospitals': return searchHospitals({ keyword: filters.keyword, status: filters.status === 'ALL' ? null : filters.status === 'ACTIVE' ? 'ACTIVE' : 'SUSPENDED' }, pageable);
            case 'specialties': return searchSpecialties(filters.keyword, pageable);
            case 'service-categories': return searchServiceCategories({ keyword: filters.keyword, active }, pageable);
            case 'ranks': return searchRanks(filters.keyword, pageable);
            case 'icd10': return searchIcd10(filters.keyword, pageable);
            case 'ingredients': return searchIngredients(filters.keyword, pageable);
            case 'medicines': return searchMedicines({ keyword: filters.keyword, active }, pageable);
            case 'articles': return searchArticles({ keyword: filters.keyword, published: active }, pageable);
          }
        };
        let response = await search();
        if (page > 0 && page >= response.totalPages) {
          pageable.page = Math.max(0, response.totalPages - 1);
          response = await search();
        }
        if (resourceRequests.current[section] === request) setSectionData(section, response);
      }
      else if (section === 'system-logs') {
        const response = await searchSystemLogs(filtersForLogs, { ...pageable, sortDirection: 'DESC' });
        if (resourceRequests.current[section] !== request) return;
        setLogs(response.content);
        setLogPagination({ page: response.page, size: response.size, totalElements: response.totalElements, totalPages: response.totalPages });
        loadedSections.current.add(section);
      }
    } catch (caught) {
      if (resourceRequests.current[section] !== request) return;
      if (caught instanceof SystemAdminApiError && (caught.status === 401 || caught.status === 403)) {
        handleError(caught);
      } else {
        setListFailures(current => ({
          ...current,
          [section]: {
            message: caught instanceof Error ? caught.message : 'Không thể tải danh sách.',
            retry: () => void loadSection(section, true, page, size, filtersForLogs),
          },
        }));
      }
    } finally {
      if (resourceRequests.current[section] === request) setLoadingSection(current => current === section ? null : current);
    }
  }, [handleError, setSectionData]);

  const loadOverview = useCallback(async () => {
    setLoadingSection('overview');
    setError('');
    const results = await Promise.allSettled([
      searchHospitals(), searchSpecialties(), searchMedicines(), searchArticles(), searchSystemLogs(),
      searchHospitals({ status: 'ACTIVE' }, { page: 0, size: 1 }),
      searchArticles({ published: true }, { page: 0, size: 1 }),
    ]);
    const [hospitalResult, specialtyResult, medicineResult, articleResult, logResult, activeResult, publishedResult] = results;
    if (hospitalResult.status === 'fulfilled') {
      const page = hospitalResult.value;
      setSectionData('hospitals', page);
      setStats((current) => ({ ...current, hospitals: page.totalElements }));
    }
    if (activeResult.status === 'fulfilled') setStats(current => ({ ...current, activeHospitals: activeResult.value.totalElements }));
    if (specialtyResult.status === 'fulfilled') {
      setSectionData('specialties', specialtyResult.value);
      setStats((current) => ({ ...current, specialties: specialtyResult.value.totalElements }));
    }
    if (medicineResult.status === 'fulfilled') {
      setSectionData('medicines', medicineResult.value);
      setStats((current) => ({ ...current, medicines: medicineResult.value.totalElements }));
    }
    if (articleResult.status === 'fulfilled') {
      setSectionData('articles', articleResult.value);

    }
    if (publishedResult.status === 'fulfilled') setStats(current => ({ ...current, publishedArticles: publishedResult.value.totalElements }));
    if (logResult.status === 'fulfilled') {
      setLogs(logResult.value.content);
      setLogPagination({ page: logResult.value.page, size: logResult.value.size, totalElements: logResult.value.totalElements, totalPages: logResult.value.totalPages });
      setStats((current) => ({ ...current, recentLogs: logResult.value.totalElements }));
      loadedSections.current.add('system-logs');
    }
    const failure = results.find((result) => result.status === 'rejected');
    if (failure?.status === 'rejected') handleError(failure.reason);
    loadedSections.current.add('overview');
    setOverviewLoaded(true);
    setLoadingSection(null);
  }, [handleError, setSectionData]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const session = getStoredAuthSession();
      if (!session?.roles.includes('SUPER_ADMIN')) router.replace('/patient/login');
      else setReady(true);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [router]);

  useEffect(() => {
    if (!ready) return;
    const timeout = window.setTimeout(() => {
      if (activeSection === 'overview') void loadOverview();
      else void loadSection(activeSection);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [activeSection, loadOverview, loadSection, ready]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 3500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const ensureEditorCatalogs = async (section: EditableSection) => {
    const tasks: Promise<unknown>[] = [];
    if (section === 'medicines' && !loadedSections.current.has('ingredients')) tasks.push(loadSection('ingredients'));
    if (section === 'articles' && !loadedSections.current.has('specialties')) tasks.push(loadSection('specialties'));
    if (section === 'service-categories' && !loadedSections.current.has('service-categories')) tasks.push(loadSection('service-categories'));
    await Promise.all(tasks);
  };

  const openCreate = async (section: EditableSection) => {
    await ensureEditorCatalogs(section);
    setEditor({ section });
  };

  const openHospitalAdmin = (hospital: HospitalSummary) => {
    if (hospital.status !== 'ACTIVE') return;
    setNotice('');
    setEditor({ mode: 'hospital-admin', hospital });
  };

  const submitHospitalAdmin = async (hospital: HospitalSummary, values: HospitalAdminFormValues) => {
    try {
      const account = await createHospitalAdmin(hospital.id, values);
      setEditor(null);
      setNotice(`Đã cấp tài khoản ${account.username} cho ${account.hospitalName}. Vui lòng bàn giao mật khẩu ban đầu cho quản trị viên.`);
    } catch (caught) {
      if (caught instanceof SystemAdminApiError && caught.status === 401) {
        clearStoredAuthSession();
        router.replace('/patient/login');
      }
      // Keep the form open, including its values, for validation, conflict and business errors.
      throw caught;
    }
  };

  const openEdit = async (section: EditableSection, item: SystemResource) => {
    setError('');
    try {
      await ensureEditorCatalogs(section);
      if (section === 'hospitals') setEditor({ section, item: await getHospitalDetail(item.id) });
      else if (section === 'articles') setEditor({ section, item: await getArticleDetail(item.id) });
      else setEditor({ section, item });
    } catch (caught) { handleError(caught); }
  };

  const refreshSection = async (section: SystemSection) => {
    loadedSections.current.delete(section);
    if (section === 'overview') await loadOverview();
    else if (section === 'system-logs') await filterLogs(logFilters, logPagination.page, logPagination.size);
    else {
      const pagination = resourcePagination[section];
      await loadSection(section, true, pagination.page, pagination.size);
    }
  };

  const changeResourcePage = async (section: ResourceSection, page: number, size = resourcePagination[section].size) => {
    await loadSection(section, true, page, size);
  };

  const searchResource = (section: ResourceSection, keyword: string, status: 'ALL' | 'ACTIVE' | 'INACTIVE') => {
    resourceFilters.current[section] = { keyword, status };
    void loadSection(section, true, 0, resourcePagination[section].size);
  };

  const saveEditor = async (section: EditableSection, payload: Record<string, unknown>) => {
    if (section === 'hospitals') {
      if (payload.id) await updateHospital(payload as Parameters<typeof updateHospital>[0]);
      else await createHospital(payload as Parameters<typeof createHospital>[0]);
    } else if (section === 'specialties') await saveSpecialty(payload as Parameters<typeof saveSpecialty>[0]);
    else if (section === 'service-categories') await saveServiceCategory(payload as Parameters<typeof saveServiceCategory>[0]);
    else if (section === 'ranks') await saveRank(payload as Parameters<typeof saveRank>[0]);
    else if (section === 'icd10') await saveIcd10(payload as Parameters<typeof saveIcd10>[0]);
    else if (section === 'ingredients') await saveIngredient(payload as Parameters<typeof saveIngredient>[0]);
    else if (section === 'medicines') await saveMedicine(payload as Parameters<typeof saveMedicine>[0]);
    else {
      const { thumbnailFile, ...articlePayload } = payload;
      const savedArticle = await saveArticle(articlePayload as Parameters<typeof saveArticle>[0]);
      if (thumbnailFile instanceof File) await uploadArticleThumbnail(savedArticle.id, thumbnailFile);
    }
    setEditor(null);
    setNotice('Đã lưu thay đổi thành công.');
    await refreshSection(section);
  };

  const removeRank = async (rank: RankItem) => {
    if (deletingRank.current || !window.confirm(`Xóa trình độ “${rank.name}” (${rank.code})?`)) return;
    deletingRank.current = true;
    setActionError('');
    setNotice('');
    try {
      await deleteRank(rank.id);
      resourceRequests.current.ranks = (resourceRequests.current.ranks ?? 0) + 1;
      setResources(current => ({ ...current, ranks: current.ranks.filter(item => item.id !== rank.id) }));
      const pagination = resourcePagination.ranks;
      const page = resources.ranks.length === 1 && pagination.page > 0 ? pagination.page - 1 : pagination.page;
      await loadSection('ranks', true, page, pagination.size);
      setNotice('Đã xóa trình độ.');
    } catch (caught) { handleActionError(caught); }
    finally { deletingRank.current = false; }
  };

  const removeSpecialty = async (specialty: SpecialtyItem) => {
    if (deletingSpecialty.current) {
      return;
    }
    const confirmed = window.confirm(`Xóa vĩnh viễn chuyên khoa “${specialty.name}” (${specialty.code})? Chuyên khoa sẽ bị gỡ khỏi mọi bệnh viện và không thể khôi phục.`);
    if (!confirmed) {
      return;
    }
    deletingSpecialty.current = true;
    setActionError('');
    setNotice('');
    try {
      await deleteSpecialty(specialty.id);
      const previousRequest = resourceRequests.current.specialties;
      if (previousRequest === undefined) {
        resourceRequests.current.specialties = 1;
      } else {
        resourceRequests.current.specialties = previousRequest + 1;
      }
      setResources(current => ({ ...current, specialties: current.specialties.filter(item => item.id !== specialty.id) }));
      setStats(current => ({ ...current, specialties: Math.max(0, current.specialties - 1) }));
      const pagination = resourcePagination.specialties;
      let page = pagination.page;
      if (resources.specialties.length === 1 && pagination.page > 0) {
        page = pagination.page - 1;
      }
      await loadSection('specialties', true, page, pagination.size);
      setNotice('Đã xóa chuyên khoa.');
    } catch (caught) {
      handleActionError(caught);
    } finally {
      deletingSpecialty.current = false;
    }
  };

  const toggleResource = async (section: EditableSection, item: SystemResource) => {
    setActionError('');
    try {
      if (section === 'hospitals') {
        const hospital = item as HospitalSummary;
        if (hospital.status === 'ACTIVE') {
          const reason = window.prompt('Nhập lý do tạm ngừng cơ sở:');
          if (!reason?.trim()) return;
          await suspendHospital(hospital.id, reason.trim());
        } else await activateHospital(hospital.id);
      } else if (section === 'service-categories') {
        const category = item as ServiceCategoryItem;
        await changeServiceCategoryStatus(category.id, !category.isActive);
      } else if (section === 'medicines') {
        const medicine = item as MedicineItem;
        await saveMedicine({ id: medicine.id, code: medicine.code, name: medicine.name, strength: medicine.strength, route: medicine.route, active: !medicine.active, ingredients: medicine.ingredients.map(({ ingredientId, strength }) => ({ ingredientId, strength })) });
      } else if (section === 'articles') {
        const article = item as ArticleItem;
        await changeArticlePublication(article.id, !article.published);
      }
      setNotice('Đã cập nhật trạng thái.');
      await refreshSection(section);
    } catch (caught) { handleActionError(caught); }
  };

  async function filterLogs(filters: SystemLogFilters, page = 0, size = logPagination.size) {
    setLogFilters(filters);
    await loadSection('system-logs', true, page, size, filters);
  }

  const downloadLogs = async (filters: SystemLogFilters) => {
    try {
      const blob = await exportSystemLogs(filters);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `system-logs-${new Date().toISOString().slice(0, 10)}.xlsx`;
      anchor.click();
      URL.revokeObjectURL(url);
      setNotice('Đã xuất báo cáo nhật ký.');
    } catch (caught) { handleActionError(caught); }
  };

  const logout = async () => {
    try {
      await logoutAccount();
    } catch {
      // Phiên phía client vẫn phải được xóa nếu Backend không phản hồi.
    } finally {
      clearStoredAuthSession();
      router.replace('/patient/login');
    }
  };

  const today = formatDisplayDate(new Date());
  const resourceSection: ResourceSection | null = activeSection !== 'overview' && activeSection !== 'system-logs' ? activeSection : null;

  return (
    <>
      <WorkspaceLayout
        workspace="Quản trị hệ thống"
        section={SECTION_TITLES[activeSection]}
        contained={activeSection !== 'overview'}
        sidebar={<SystemAdminSidebar activeSection={activeSection} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} onLogout={() => void logout()} onOpenMobile={() => setMobileOpen(true)} onSelect={selectSection} />}
        headerActions={<>
          <div className="hidden shrink-0 items-center gap-2 mc-caption font-semibold text-slate-600 md:flex"><CalendarDays aria-hidden="true" className="size-4" /><span>{today}</span></div>
          <ClinicalAccountMenu />
        </>}
      >
        <fieldset disabled={!ready} inert={!ready} className="contents">
        {activeSection === 'overview' && <SystemOverview onNavigate={selectSection} stats={stats} loading={!overviewLoaded} />}
        {resourceSection && <SystemResourceView failure={listFailures[resourceSection]} initialQuery={resourceFilters.current[resourceSection]?.keyword} initialStatus={resourceFilters.current[resourceSection]?.status} onSearch={(query, status) => searchResource(resourceSection, query, status)} onCreateHospitalAdmin={openHospitalAdmin} onDeleteRank={rank => void removeRank(rank)} onDeleteSpecialty={specialty => void removeSpecialty(specialty)} items={resources[resourceSection]} key={resourceSection} loading={!ready || (!loadedSections.current.has(resourceSection) && !listFailures[resourceSection]) || loadingSection === resourceSection} onAdd={(section) => void openCreate(section)} onEdit={(section, item) => void openEdit(section, item)} onPageChange={(page) => void changeResourcePage(resourceSection, page)} onPageSizeChange={(size) => void changeResourcePage(resourceSection, 0, size)} onToggle={(section, item) => void toggleResource(section, item)} page={resourcePagination[resourceSection].page} section={resourceSection} size={resourcePagination[resourceSection].size} totalElements={resourcePagination[resourceSection].totalElements} totalPages={resourcePagination[resourceSection].totalPages} />}
        {activeSection === 'system-logs' && <SystemLogView failure={listFailures['system-logs']} initialFilters={logFilters} items={logs} loading={!ready || (!loadedSections.current.has('system-logs') && !listFailures['system-logs']) || loadingSection === 'system-logs'} onExport={downloadLogs} onPageChange={(page) => filterLogs(logFilters, page, logPagination.size)} onPageSizeChange={(size) => filterLogs(logFilters, 0, size)} onSearch={filterLogs} page={logPagination.page} size={logPagination.size} totalElements={logPagination.totalElements} totalPages={logPagination.totalPages} />}
        </fieldset>
      </WorkspaceLayout>

      <ToastMessage message={actionError} tone="warning" onDismiss={() => setActionError('')} />
      <ToastMessage message={notice} onDismiss={()=>setNotice('')}/>
      {editor?.mode === 'hospital-admin' && <SystemEditorModal hospital={editor.hospital} key={`hospital-admin-${editor.hospital.id}`} mode="hospital-admin" onClose={() => setEditor(null)} onCreateHospitalAdmin={(values) => submitHospitalAdmin(editor.hospital, values)} />}
      {editor && editor.mode !== 'hospital-admin' && <SystemEditorModal ingredients={resources.ingredients as IngredientItem[]} item={editor.item} key={`${editor.section}-${editor.item?.id ?? 'new'}`} onClose={() => setEditor(null)} onSave={saveEditor} section={editor.section} serviceCategories={resources['service-categories'] as ServiceCategoryItem[]} specialties={resources.specialties as SpecialtyItem[]} />}
    </>
  );
}

export { SystemAdminPage as SystemAdminScreen };
