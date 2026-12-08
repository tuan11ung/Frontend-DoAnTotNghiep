'use client';

import {AdminListLoadError} from '@/src/shared/components/admin-table/AdminListLoadError';
import {hospitalDetailFields, systemDetailFields} from './system-detail-fields';
import {getArticleDetail, getHospitalDetail} from '../api/system-admin-api';

import {AdminTableAction} from '@/src/shared/components/admin-table/AdminTableAction';
import {AdminDetailRow} from '@/src/shared/components/admin-table/AdminDetailRow';

import {formatDisplayDateTime} from '@/src/shared/utils/date-format';

import {type ReactNode, useCallback, useMemo, useState} from 'react';
import type {LucideIcon} from 'lucide-react';
import {
    BookOpenText,
    Building2,
    FileHeart,
    Microscope,
    PauseCircle,
    Pencil,
    Pill,
    PlayCircle,
    Search,
    Stethoscope,
    Tags,
    Trash2,
    UserCog,
    UserPlus,
} from 'lucide-react';
import type {
    ArticleItem,
    EditableSection,
    HospitalLevel,
    HospitalSummary,
    Icd10Item,
    IngredientItem,
    MedicineItem,
    RankItem,
    ResourceSection,
    ServiceCategoryItem,
    SpecialtyItem,
    SystemResource,
} from '../types';
import {getRankOrderLabel} from '../rank-levels';
import {AddButton} from '@/src/shared/components/AddButton';
import {AutoSearchBar} from '@/src/shared/components/AutoSearchBar';
import {AdminAdvancedFilters} from '@/src/shared/components/admin-table/AdminAdvancedFilters';
import {AdminListFilter} from '@/src/shared/components/admin-table/AdminListFilter';
import {AdminListPanel, AdminListToolbar} from '@/src/shared/components/admin-table/AdminListPanel';
import {AdminTable as ScrollableTable, AdminTableColumns} from '@/src/shared/components/admin-table/AdminTable';
import {AdminTableText} from '@/src/shared/components/admin-table/AdminTableText';
import {StatusBadge as BaseStatusBadge} from '@/src/shared/components/StatusBadge';
import {RankActions} from './RankActions';
import {SystemPagination} from './SystemPagination';

interface SystemResourceViewProps {
    initialQuery?: string;
    initialStatus?: 'ALL' | 'ACTIVE' | 'INACTIVE';
    onSearch?: (query: string, status: 'ALL' | 'ACTIVE' | 'INACTIVE') => void;
    section: ResourceSection;
    items: SystemResource[];
    loading: boolean;
    failure?: { message: string; retry: () => void };
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    onAdd: (section: EditableSection) => void;
    onEdit: (section: EditableSection, item: SystemResource) => void;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    onToggle: (section: EditableSection, item: SystemResource) => void;
    onCreateHospitalAdmin: (hospital: HospitalSummary) => void;
    onDeleteRank?: (rank: RankItem) => void;
    onDeleteSpecialty?: (specialty: SpecialtyItem) => void;
}

interface SectionMeta {
    title: string;
    subtitle: string;
    addLabel: string;
    search: string;
    icon: LucideIcon;
    columns: string[];
    hasStatus: boolean;
}

const SECTION_META: Record<ResourceSection, SectionMeta> = {
    hospitals: {
        title: 'Quản lý cơ sở y tế',
        subtitle: 'Khởi tạo, cập nhật và kiểm soát trạng thái các cơ sở trong mạng lưới.',
        addLabel: 'Thêm cơ sở',
        search: 'Tìm theo mã, tên hoặc tỉnh thành',
        icon: Building2,
        columns: ['Cơ sở y tế', 'Tuyến', 'Tỉnh / Thành', 'Trạng thái', 'Thao tác'],
        hasStatus: true
    },
    specialties: {
        title: 'Danh mục chuyên khoa',
        subtitle: 'Danh mục chuyên khoa chuẩn được sử dụng trên toàn hệ thống.',
        addLabel: 'Thêm chuyên khoa',
        search: 'Tìm theo mã hoặc tên chuyên khoa',
        icon: Stethoscope,
        columns: ['Chuyên khoa', 'Mô tả', 'Mã hệ thống', 'Thao tác'],
        hasStatus: false
    },
    'service-categories': {
        title: 'Nhóm dịch vụ cận lâm sàng',
        subtitle: 'Quản lý cấu trúc nhóm dịch vụ dùng chung cho các cơ sở.',
        addLabel: 'Thêm nhóm dịch vụ',
        search: 'Tìm theo mã hoặc tên nhóm',
        icon: Tags,
        columns: ['Nhóm dịch vụ', 'Nhóm cha', 'Cấp danh mục', 'Trạng thái', 'Thao tác'],
        hasStatus: true
    },
    ranks: {
        title: 'Danh mục trình độ bác sĩ',
        subtitle: 'Danh mục chuẩn dùng chung toàn hệ thống; mỗi trình độ có một bậc chuyên môn cố định.',
        addLabel: 'Thêm mới',
        search: 'Tìm theo mã hoặc tên trình độ',
        icon: UserCog,
        columns: ['Trình độ', 'Mã', 'Bậc chuyên môn', 'Thao tác'],
        hasStatus: false
    },
    icd10: {
        title: 'Danh mục mã bệnh ICD-10',
        subtitle: 'Quản lý bộ mã chẩn đoán bệnh dùng trong hồ sơ khám chữa bệnh.',
        addLabel: 'Thêm mã ICD-10',
        search: 'Tìm theo mã hoặc tên bệnh',
        icon: FileHeart,
        columns: ['Mã ICD-10', 'Tên bệnh / Chẩn đoán', 'ID', 'Thao tác'],
        hasStatus: false
    },
    ingredients: {
        title: 'Danh mục hoạt chất',
        subtitle: 'Quản lý hoạt chất dùng để cấu thành danh mục thuốc.',
        addLabel: 'Thêm hoạt chất',
        search: 'Tìm theo tên hoạt chất',
        icon: Microscope,
        columns: ['Hoạt chất', 'ID hệ thống', 'Phạm vi sử dụng', 'Thao tác'],
        hasStatus: false
    },
    medicines: {
        title: 'Danh mục thuốc',
        subtitle: 'Quản lý thuốc, đường dùng, hàm lượng và thành phần hoạt chất.',
        addLabel: 'Thêm thuốc',
        search: 'Tìm theo mã, tên hoặc hoạt chất',
        icon: Pill,
        columns: ['Thuốc', 'Hàm lượng / Đường dùng', 'Hoạt chất', 'Trạng thái', 'Thao tác'],
        hasStatus: true
    },
    articles: {
        title: 'Bài viết sức khỏe',
        subtitle: 'Biên tập và kiểm soát nội dung được công khai trên MedConnect.',
        addLabel: 'Viết bài mới',
        search: 'Tìm theo tiêu đề, tóm tắt hoặc chuyên khoa',
        icon: BookOpenText,
        columns: ['Bài viết', 'Chuyên khoa', 'Cập nhật', 'Trạng thái', 'Thao tác'],
        hasStatus: true
    },
};

const LEVEL_LABELS: Record<HospitalLevel, string> = {
    CENTRAL: 'Trung ương',
    PROVINCIAL: 'Tuyến tỉnh',
    DISTRICT: 'Tuyến xã',
};

function getSearchText(item: SystemResource) {
    if ('title' in item) return `${item.title} ${item.summary ?? ''} ${item.specialtyName ?? ''}`;
    if ('ingredients' in item) return `${item.code} ${item.name} ${item.ingredients.map((entry) => entry.ingredientName).join(' ')}`;
    if ('province' in item) return `${item.code} ${item.name} ${item.province ?? ''}`;
    if ('code' in item) return `${item.code} ${item.name}`;
    return item.name;
}

function getActive(item: SystemResource): boolean | undefined {
    if ('status' in item) return item.status === 'ACTIVE';
    if ('isActive' in item) return item.isActive;
    if ('active' in item) return item.active;
    if ('published' in item) return item.published;
    return undefined;
}

function StatusBadge({active, activeLabel = 'Đang hoạt động', inactiveLabel = 'Tạm ngừng'}: {
    active: boolean;
    activeLabel?: string;
    inactiveLabel?: string
}) {
    return <BaseStatusBadge
        tone={active ? 'success' : 'neutral'}>{active ? activeLabel : inactiveLabel}</BaseStatusBadge>;
}

function StatusAction({active, section, onClick}: {
    active: boolean;
    section: EditableSection;
    item: SystemResource;
    onClick: () => void
}) {
    const publication = section === 'articles';
    const label = publication ? (active ? 'Gỡ đăng' : 'Đăng bài') : (active ? 'Tạm ngừng' : 'Kích hoạt');
    const Icon = active ? PauseCircle : PlayCircle;
    return <AdminTableAction label={label} icon={<Icon/>} onClick={onClick}/>;
}

function RowActions({active, item, section, onEdit, onToggle, children}: {
    active?: boolean;
    item: SystemResource;
    section: EditableSection;
    onEdit: SystemResourceViewProps['onEdit'];
    onToggle: SystemResourceViewProps['onToggle'];
    children?: ReactNode
}) {
    return (
        <div className="flex flex-nowrap items-center justify-center gap-2">
            {children}
            <AdminTableAction label="Chỉnh sửa" icon={<Pencil/>} onClick={() => onEdit(section, item)}/>
            {typeof active === 'boolean' &&
                <StatusAction active={active} section={section} item={item} onClick={() => onToggle(section, item)}/>}
        </div>
    );
}

function renderCells(section: ResourceSection, item: SystemResource, items: SystemResource[], onEdit: SystemResourceViewProps['onEdit'], onToggle: SystemResourceViewProps['onToggle'], onCreateHospitalAdmin: SystemResourceViewProps['onCreateHospitalAdmin'], onDeleteRank: SystemResourceViewProps['onDeleteRank'], onDeleteSpecialty: SystemResourceViewProps['onDeleteSpecialty']): ReactNode {
    if (section === 'hospitals') {
        const hospital = item as HospitalSummary;
        const active = hospital.status === 'ACTIVE';
        return <>
            <td className="px-5 py-4"><p className="font-bold text-slate-900"><AdminTableText plain
                                                                                              text={hospital.name}/></p>
                <p className="mt-1 font-mono mc-caption text-slate-600"><AdminTableText plain text={hospital.code}
                                                                                        lines={1}/></p></td>
            <td className="px-4 py-4"><span
                className="block max-w-full rounded-md bg-blue-50 px-2.5 py-1 mc-status-badge font-bold text-blue-700">{LEVEL_LABELS[hospital.level]}</span>
            </td>
            <td className="px-4 py-4 font-medium text-slate-600">{hospital.province?.trim() || '-'}</td>
            <td className="px-4 py-4"><StatusBadge active={active} inactiveLabel="Đã tạm ngừng"/></td>
            <td className="px-5 py-4"><RowActions active={active} item={item} onEdit={onEdit} onToggle={onToggle}
                                                  section={section}>
                <AdminTableAction label="Cấp tài khoản" icon={<UserPlus/>} disabled={!active}
                                  onClick={() => onCreateHospitalAdmin(hospital)}/>
            </RowActions></td>
        </>;
    }
    if (section === 'specialties') {
        const specialty = item as SpecialtyItem;
        return <>
            <td className="px-5 py-4">
                <p className="font-bold text-slate-900"><AdminTableText plain text={specialty.name}/>
                </p>
            </td>
            <td className="max-w-md px-4 py-4 text-slate-600"><AdminTableText plain text={specialty.description}/></td>
            <td className="px-4 py-4 font-mono mc-body font-bold text-slate-600">{specialty.code}</td>
            <td className="px-5 py-4"><RowActions item={item} onEdit={onEdit} onToggle={onToggle} section={section}>
                <AdminTableAction label="Xóa" icon={<Trash2/>} tone="danger" disabled={!onDeleteSpecialty}
                                  onClick={() => {
                                      if (onDeleteSpecialty) {
                                          onDeleteSpecialty(specialty);
                                      }
                                  }}/>
            </RowActions></td>
        </>;
    }
    if (section === 'service-categories') {
        const category = item as ServiceCategoryItem;
        const parent = (items as ServiceCategoryItem[]).find((entry) => entry.id === category.parentId);
        return <>
            <td className="px-5 py-4"><p className="font-bold text-slate-900"><AdminTableText plain
                                                                                              text={category.name}/></p>
                <p className="mt-1 font-mono mc-caption text-slate-600"><AdminTableText plain text={category.code}
                                                                                        lines={1}/></p></td>
            <td className="px-4 py-4 text-slate-600"><AdminTableText plain text={parent?.name} lines={1}/></td>
            <td className="px-4 py-4"><span
                className="rounded-md bg-violet-50 px-2.5 py-1 mc-status-badge font-bold text-violet-700">{category.parentId ? 'Nhóm con' : 'Nhóm gốc'}</span>
            </td>
            <td className="px-4 py-4"><StatusBadge active={category.isActive}/></td>
            <td className="px-5 py-4"><RowActions active={category.isActive} item={item} onEdit={onEdit}
                                                  onToggle={onToggle} section={section}/></td>
        </>;
    }
    if (section === 'ranks') {
        const rank = item as RankItem;
        return <>
            <td className="px-5 py-4 font-bold text-slate-900"><AdminTableText plain text={rank.name}/></td>
            <td className="px-4 py-4 font-mono text-sm text-slate-600">{rank.code}</td>
            <td className="px-4 py-4"><span
                className="inline-flex min-h-8 items-center justify-center rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-extrabold text-slate-700">{getRankOrderLabel(rank.rankOrder)}</span>
            </td>
            <td className="px-5 py-4"><RankActions rank={rank} onEdit={() => onEdit('ranks', rank)}
                                                   onDelete={onDeleteRank ? () => onDeleteRank(rank) : undefined}/></td>
        </>;
    }
    if (section === 'icd10') {
        const icd = item as Icd10Item;
        return <>
            <td className="px-5 py-4"><span
                className="rounded-lg bg-rose-50 px-3 py-1.5 font-mono mc-body font-extrabold text-rose-700">{icd.code}</span>
            </td>
            <td className="px-4 py-4 font-semibold text-slate-800"><AdminTableText plain text={icd.name}/></td>
            <td className="px-4 py-4 font-mono mc-caption text-slate-600">#{icd.id}</td>
            <td className="px-5 py-4"><RowActions item={item} onEdit={onEdit} onToggle={onToggle} section={section}/>
            </td>
        </>;
    }
    if (section === 'ingredients') {
        const ingredient = item as IngredientItem;
        return <>
            <td className="px-5 py-4 font-bold text-slate-900"><AdminTableText plain text={ingredient.name}/></td>
            <td className="px-4 py-4 font-mono mc-caption text-slate-600">#{ingredient.id}</td>
            <td className="px-4 py-4 text-slate-600">Danh mục dùng chung</td>
            <td className="px-5 py-4"><RowActions item={item} onEdit={onEdit} onToggle={onToggle} section={section}/>
            </td>
        </>;
    }
    if (section === 'medicines') {
        const medicine = item as MedicineItem;
        return <>
            <td className="px-5 py-4"><p className="font-bold text-slate-900"><AdminTableText plain
                                                                                              text={medicine.name}/></p>
                <p className="mt-1 font-mono mc-caption text-slate-600"><AdminTableText plain text={medicine.code}
                                                                                        lines={1}/></p></td>
            <td className="px-4 py-4"><p className="font-semibold text-slate-700"><AdminTableText plain
                                                                                                  text={medicine.strength}/>
            </p><p className="mt-1 mc-caption text-slate-600"><AdminTableText plain text={medicine.route}/></p></td>
            <td className="max-w-sm px-4 py-4">
                <div className="flex flex-wrap gap-1.5">{!medicine.ingredients.length &&
                    <AdminTableText plain/>}{medicine.ingredients.map((entry) => <span
                    className="rounded-md bg-emerald-50 px-2 py-1 mc-status-badge font-semibold text-emerald-700"
                    key={`${entry.ingredientId}-${entry.strength}`}>{entry.ingredientName}{entry.strength ? ` ${entry.strength}` : ''}</span>)}</div>
            </td>
            <td className="px-4 py-4"><StatusBadge active={medicine.active}/></td>
            <td className="px-5 py-4"><RowActions active={medicine.active} item={item} onEdit={onEdit}
                                                  onToggle={onToggle} section={section}/></td>
        </>;
    }
    const article = item as ArticleItem;
    return <>
        <td className="max-w-md px-5 py-4"><p className="font-bold text-slate-900"><AdminTableText plain
                                                                                                   text={article.title}/>
        </p><p className="mt-1 line-clamp-1 mc-caption text-slate-600"><AdminTableText plain text={article.summary}/>
        </p></td>
        <td className="px-4 py-4 mc-body font-semibold text-slate-600"><AdminTableText plain
                                                                                       text={article.specialtyName || 'Tin chung'}
                                                                                       lines={1}/></td>
        <td className="px-4 py-4 mc-caption text-slate-600">{formatDisplayDateTime(article.updatedAt)}</td>
        <td className="px-4 py-4"><StatusBadge active={article.published} activeLabel="Đã đăng"
                                               inactiveLabel="Bản nháp"/></td>
        <td className="px-5 py-4"><RowActions active={article.published} item={item} onEdit={onEdit} onToggle={onToggle}
                                              section={section}/></td>
    </>;
}

const COLUMN_WIDTHS: Record<ResourceSection, number[]> = {
    hospitals: [300, 160, 200, 180, 152],
    specialties: [280, 320, 160, 108],
    'service-categories': [280, 260, 160, 180, 108],
    ranks: [280, 180, 160, 108],
    icd10: [160, 400, 160, 80],
    ingredients: [320, 160, 220, 80],
    medicines: [300, 240, 320, 180, 108],
    articles: [380, 220, 180, 160, 108]
};

export function SystemResourceView({
                                       initialQuery = '',
                                       initialStatus = 'ALL',
                                       onSearch,
                                       section,
                                       items,
                                       loading,
                                       failure,
                                       page,
                                       size,
                                       totalElements,
                                       totalPages,
                                       onAdd,
                                       onEdit,
                                       onPageChange,
                                       onPageSizeChange,
                                       onToggle,
                                       onCreateHospitalAdmin,
                                       onDeleteRank,
                                       onDeleteSpecialty
                                   }: SystemResourceViewProps) {
    const [query, setQuery] = useState(initialQuery);
    const [status, setStatus] = useState(initialStatus);
    const [keyword, setKeyword] = useState(initialQuery);
    const search = useCallback((next: string) => {
        setKeyword(next);
        onSearch?.(next, status);
        if (!onSearch) onPageChange(0);
    }, [onSearch, status, onPageChange]);
    const meta = SECTION_META[section];
    const Icon = meta.icon;
    const filteredItems = useMemo(() => {
        if (onSearch) return items;
        const normalized = keyword.toLocaleLowerCase('vi');
        return items.filter((item) => {
            const active = getActive(item);
            if (status === 'ACTIVE' && active === false) return false;
            if (status === 'INACTIVE' && active === true) return false;
            return !normalized || getSearchText(item).toLocaleLowerCase('vi').includes(normalized);
        });
    }, [items, keyword, status, onSearch]);

    return (
        <AdminListPanel appointmentListLayout headingLevel="h1" aria-busy={loading} title={meta.title}
                        description={meta.subtitle} icon={<Icon className="size-5"/>}
                        actions={<AddButton disabled={loading}
                                            onClick={() => onAdd(section)}>{meta.addLabel}</AddButton>}
                        headerContent={

                            <AdminListToolbar compact
                                              className="min-w-0 basis-full border-0 bg-transparent p-0 sm:px-0">
                                <AutoSearchBar aria-label={meta.search} placeholder={meta.search}
                                               className="min-w-0 flex-1"
                                               maxLength={100} value={query} appliedValue={keyword}
                                               onValueChange={setQuery} onSearch={search} disabled={loading}/>
                                {meta.hasStatus &&
                                    <AdminAdvancedFilters disabled={loading} activeCount={Number(status !== 'ALL')}
                                                          onReset={() => {
                                                              setStatus('ALL');
                                                              onSearch?.(keyword, 'ALL');
                                                              if (!onSearch) onPageChange(0);
                                                          }}>
                                        <AdminListFilter stackedLabel floatingResults allValue="ALL" label="Trạng thái"
                                                         value={status} disabled={loading}
                                                         options={[{value: 'ALL', label: 'Tất cả'}, {
                                                             value: 'ACTIVE',
                                                             label: 'Đang hoạt động'
                                                         }, {value: 'INACTIVE', label: 'Tạm ngừng / Nháp'}]}
                                                         onChange={next => {
                                                             setStatus(next);
                                                             setKeyword(query.trim());
                                                             onSearch?.(query.trim(), next);
                                                             if (!onSearch) onPageChange(0);
                                                         }}/>
                                    </AdminAdvancedFilters>}
                            </AdminListToolbar>}>

            <ScrollableTable compactActions aria-busy={loading} stickyActions label="Danh sách quản trị hệ thống"
                             maxHeight="none" key={`${page}:${size}`}>
                <table className="w-full text-left text-sm"
                       style={{minWidth: COLUMN_WIDTHS[section].reduce((sum, width) => sum + width, 0)}}>
                    <AdminTableColumns fixedLastColumn widths={COLUMN_WIDTHS[section]}/>
                    <thead className="bg-slate-50 mc-table-header font-bold uppercase tracking-wider text-slate-600">
                    <tr>{meta.columns.map((column, index) => <th
                        className={`${index === 0 ? 'px-5' : 'px-4'} py-3 ${index === meta.columns.length - 1 ? 'whitespace-nowrap text-center' : ''}`}
                        key={column}>{column}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">{!loading && !failure && filteredItems.map((item) =>
                        <AdminDetailRow title={`Chi tiết ${"title" in item ? item.title : item.name}`}
                                        disabled={loading} fields={systemDetailFields(item, items)}
                                        loadFields={section === "hospitals" ? async () => hospitalDetailFields(await getHospitalDetail(item.id)) : section === "articles" ? async () => systemDetailFields(await getArticleDetail(item.id), items) : undefined}
                                        className={getActive(item) === false ? 'bg-slate-50/70' : 'hover:bg-blue-50/20'}
                                        key={item.id}>{renderCells(section, item, items, onEdit, onToggle, onCreateHospitalAdmin, onDeleteRank, onDeleteSpecialty)}</AdminDetailRow>)}</tbody>
                </table>
                {!loading && !failure && filteredItems.length === 0 &&
                    <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center"><Search
                        className="h-9 w-9 text-slate-400"/><p
                        className="mt-3 mc-card-heading font-bold text-slate-700">Không tìm thấy dữ liệu phù hợp</p><p
                        className="mt-1 mc-body text-slate-600">Thử thay đổi từ khóa hoặc tải lại dữ liệu.</p></div>}
                {failure && <AdminListLoadError message={failure.message} onRetry={failure.retry}/>}
                {loading && <div role="status"
                                 className="flex min-h-56 items-center justify-center mc-body font-semibold text-slate-600">Đang
                    tải dữ liệu...</div>}
            </ScrollableTable>
            <SystemPagination loading={loading || Boolean(failure)} onPageChange={onPageChange}
                              onPageSizeChange={onPageSizeChange} page={page} size={size} totalElements={totalElements}
                              totalPages={totalPages}/>
        </AdminListPanel>
    );
}
