'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ArrowRight, BookOpen, Building2, CalendarPlus, Clock3, MapPin, Phone, SearchX, Stethoscope } from 'lucide-react';
import { publicApi, type PublicArticle, type PublicDoctor, type PublicHospital } from '../public-data/public-api';
import { hospitalLevelLabels } from '../hospital-detail/data/public-hospital-data';
import { AutoSearchBar, SearchBarInput } from '@/src/shared/components/AutoSearchBar';
import { UnderlineTabs } from '@/src/shared/components/UnderlineTabs';
import { PaginationBar } from '@/src/shared/components/pagination/PaginationBar';
import { PageHeader } from '@/src/shared/components/layout/PageHeader';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import { formatDisplayDate } from '@/src/shared/utils/date-format';

const tabs = { all: 'Tất cả', articles: 'Bài viết', hospitals: 'Bệnh viện', doctors: 'Bác sĩ' };
type Tab = keyof typeof tabs;
type Group = Exclude<Tab, 'all'>;
const order: Group[] = ['articles', 'hospitals', 'doctors'];
const visibleTabs: Tab[] = ['all', 'articles', 'hospitals'];
const groupIcons = { articles: BookOpen, hospitals: Building2, doctors: Stethoscope };
const PAGE_SIZE = 10;
const PREVIEW_SIZE = 3;
const SEARCH_PLACEHOLDER = 'Tìm bài viết, bệnh viện hoặc bác sĩ…';

type Results =
  | { group: 'articles'; rows: PublicArticle[]; total: number; pages: number }
  | { group: 'hospitals'; rows: PublicHospital[]; total: number; pages: number }
  | { group: 'doctors'; rows: PublicDoctor[]; total: number; pages: number };

const primaryAction = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-pressed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const outlineAction = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-ink hover:bg-tint focus-visible:outline-2 focus-visible:outline-primary';
const titleLink = 'rounded-sm hover:text-primary focus-visible:outline-2 focus-visible:outline-primary';

function searchUrl(q: string, tab: Tab, page = 0) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (tab !== 'all') params.set('type', tab);
  if (page) params.set('page', String(page));
  if (params.size) return '/search?' + params;
  return '/search';
}

async function loadGroup(group: Group, q: string, page: number, size: number, signal: AbortSignal): Promise<Results> {
  if (group === 'articles') {
    const data = await publicApi.articles(q, page, size, signal);
    return { group, total: data.totalElements, pages: data.totalPages, rows: data.content };
  }
  if (group === 'hospitals') {
    const data = await publicApi.hospitals(q, page, size, signal);
    return { group, total: data.totalElements, pages: data.totalPages, rows: data.content };
  }
  const data = await publicApi.doctors(q, page, size, signal);
  return { group, total: data.totalElements, pages: data.totalPages, rows: data.content };
}

/** Ảnh đại diện của một kết quả; không có ảnh hoặc tải lỗi thì hiện icon. */
function Thumbnail({ url, icon, className, fit }: { url?: string | null; icon: ReactNode; className: string; fit: string }) {
  const [broken, setBroken] = useState(false);
  let content = icon;
  if (url && !broken) {
    content = <Image src={url} alt="" fill unoptimized className={fit} onError={() => setBroken(true)} />;
  }
  return <div aria-hidden="true" className={`relative grid shrink-0 place-items-center overflow-hidden rounded-lg border border-tint-border bg-tint text-primary ${className}`}>{content}</div>;
}

function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return <li className="flex min-w-0 items-start gap-2 [&>svg]:mt-1 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-primary">{icon}<span className="min-w-0 break-words">{children}</span></li>;
}

function openingHours(hospital: PublicHospital) {
  const ranges: string[] = [];
  if (hospital.morningStart && hospital.morningEnd) {
    ranges.push(`${hospital.morningStart.slice(0, 5)}–${hospital.morningEnd.slice(0, 5)}`);
  }
  if (hospital.afternoonStart && hospital.afternoonEnd) {
    ranges.push(`${hospital.afternoonStart.slice(0, 5)}–${hospital.afternoonEnd.slice(0, 5)}`);
  }
  return ranges.join(', ');
}

function HospitalRow({ hospital }: { hospital: PublicHospital }) {
  const href = '/hospitals/' + hospital.id;
  const address = hospital.address || hospital.province;
  const hours = openingHours(hospital);
  const suspended = hospital.status === 'SUSPENDED';

  return <li className="flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between md:gap-6">
    <div className="flex min-w-0 flex-1 items-start gap-4">
      <Thumbnail url={hospital.logoUrl} icon={<Building2 className="size-7" />} className="size-14 sm:size-16" fit="object-contain p-1.5" />
      <div className="min-w-0 flex-1">
        <div className="flex max-w-md flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="text-lg font-bold wrap-anywhere text-ink"><Link href={href} className={titleLink}>{hospital.name}</Link></h3>
          {hospital.level && <span className="rounded-full bg-tint px-2.5 py-0.5 text-xs font-semibold text-primary">{hospitalLevelLabels[hospital.level]}</span>}
          {suspended && <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Tạm ngừng</span>}
        </div>
        <div aria-hidden="true" className="mt-2 h-0.5 w-full max-w-md rounded-full bg-danger" />
        <ul className="mt-2.5 space-y-1 text-sm leading-6 text-ink-muted">
          {address && <Fact icon={<MapPin aria-hidden="true" />}>{address}</Fact>}
          {hospital.hotline && <Fact icon={<Phone aria-hidden="true" />}>{hospital.hotline}</Fact>}
          {hours && <Fact icon={<Clock3 aria-hidden="true" />}>Giờ làm việc: {hours}</Fact>}
        </ul>
      </div>
    </div>
    <div className="flex flex-wrap gap-2 md:w-44 md:shrink-0 md:flex-col">
      {!suspended && <Link href={`/booking?hospitalId=${hospital.id}`} className={`flex-1 md:flex-none ${primaryAction}`}><CalendarPlus aria-hidden="true" className="size-4" />Đặt lịch khám</Link>}
      <Link href={href} aria-label={`Xem chi tiết ${hospital.name}`} className={`flex-1 md:flex-none ${outlineAction}`}>Xem chi tiết</Link>
    </div>
  </li>;
}

function ArticleRow({ article }: { article: PublicArticle }) {
  let published = '';
  if (article.publishedAt) {
    published = formatDisplayDate(article.publishedAt);
  }
  const meta = [article.specialtyName, published].filter(Boolean).join(' · ');

  // Link ở tiêu đề phủ cả dòng (after:inset-0) nên bấm vào đâu cũng mở bài viết.
  return <li className="group relative flex items-start gap-4 py-5">
    <Thumbnail url={article.thumbnailUrl} icon={<BookOpen className="size-7" />} className="size-20 sm:h-28 sm:w-44" fit="object-cover" />
    <div className="min-w-0 flex-1">
      <h3 className="text-base font-bold wrap-anywhere text-ink sm:text-lg">
        <Link href={'/news/' + article.id} className="after:absolute after:inset-0 group-hover:text-primary focus-visible:outline-2 focus-visible:outline-primary">{article.title}</Link>
      </h3>
      {meta && <p className="mt-1 text-xs font-medium text-ink-muted">{meta}</p>}
      {article.summary && <p className="mt-2 line-clamp-2 text-sm leading-6 text-ink-muted">{article.summary}</p>}
      <p aria-hidden="true" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary">Đọc bài viết <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></p>
    </div>
  </li>;
}

function DoctorRow({ doctor }: { doctor: PublicDoctor }) {
  const meta = [doctor.qualification, doctor.specialtyName].filter(Boolean).join(' · ');
  return <li className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex min-w-0 items-start gap-4">
      <Thumbnail icon={<Stethoscope className="size-7" />} className="size-14" fit="object-cover" />
      <div className="min-w-0">
        <h3 className="text-lg font-bold wrap-anywhere text-ink"><Link href={'/doctors/' + doctor.id} className={titleLink}>{doctor.name}</Link></h3>
        {meta && <p className="text-sm leading-6 text-ink-muted">{meta}</p>}
        <p className="text-sm leading-6 text-ink-muted">{doctor.hospitalName}</p>
      </div>
    </div>
    <Link href={'/doctors/' + doctor.id} aria-label={`Xem chi tiết ${doctor.name}`} className={outlineAction}>Xem chi tiết</Link>
  </li>;
}

function GroupRows({ results }: { results: Results }) {
  let rows: ReactNode;
  if (results.group === 'hospitals') {
    rows = results.rows.map(hospital => <HospitalRow key={hospital.id} hospital={hospital} />);
  } else if (results.group === 'articles') {
    rows = results.rows.map(article => <ArticleRow key={article.id} article={article} />);
  } else {
    rows = results.rows.map(doctor => <DoctorRow key={doctor.id} doctor={doctor} />);
  }
  return <ul className="divide-y divide-slate-200">{rows}</ul>;
}

// Khung chờ phải cùng bố cục và chiều cao với dòng thật, nếu không trang sẽ nhảy khi tải xong.
function HospitalSkeletonRow() {
  return <div className="flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between md:gap-6">
    <div className="flex min-w-0 flex-1 items-start gap-4">
      <div className="size-14 shrink-0 rounded-lg bg-slate-100 sm:size-16" />
      <div className="min-w-0 flex-1">
        <div className="flex h-7 items-center"><div className="h-4 w-56 max-w-full rounded bg-slate-200" /></div>
        <div className="mt-2 h-0.5 w-full max-w-md rounded-full bg-slate-100" />
        <div className="mt-2.5 space-y-1">
          {[1, 2, 3].map(line => <div key={line} className="flex h-6 items-center"><div className="h-3 w-48 max-w-full rounded bg-slate-100" /></div>)}
        </div>
      </div>
    </div>
    <div className="flex gap-2 md:w-44 md:shrink-0 md:flex-col">
      <div className="h-11 flex-1 rounded-lg bg-slate-200 md:flex-none" />
      <div className="h-11 flex-1 rounded-lg bg-slate-100 md:flex-none" />
    </div>
  </div>;
}

function ArticleSkeletonRow() {
  return <div className="flex items-start gap-4 py-5">
    <div className="size-20 shrink-0 rounded-lg bg-slate-100 sm:h-28 sm:w-44" />
    <div className="min-w-0 flex-1 space-y-3 py-1">
      <div className="h-4 w-3/5 rounded bg-slate-200" />
      <div className="h-3 w-24 rounded bg-slate-100" />
      <div className="h-3 w-4/5 rounded bg-slate-100" />
      <div className="h-3 w-28 rounded bg-slate-100" />
    </div>
  </div>;
}

function LoadingRows({ tab }: { tab: Tab }) {
  let Row = HospitalSkeletonRow;
  if (tab === 'all' || tab === 'articles') Row = ArticleSkeletonRow;

  return <div role="status" className="animate-pulse">
    <span className="sr-only">Đang tìm kiếm…</span>
    <div aria-hidden="true">
      <div className="flex h-5 items-center"><div className="h-3 w-32 rounded bg-slate-200" /></div>
      {tab === 'all' && <div className="mt-4 border-t border-slate-200 pt-4"><div className="flex h-9 items-center"><div className="h-4 w-28 rounded bg-slate-200" /></div></div>}
      <div className="divide-y divide-slate-200">{[1, 2, 3].map(row => <Row key={row} />)}</div>
    </div>
  </div>;
}

function ResultList({ q, tab, page }: { q: string; tab: Tab; page: number }) {
  const router = useRouter();
  const [data, setData] = useState<Results[]>([]);
  const [failed, setFailed] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let groups = order;
    let size = PREVIEW_SIZE;
    if (tab !== 'all') {
      groups = [tab];
      size = PAGE_SIZE;
    }
    Promise.allSettled(groups.map(group => loadGroup(group, q, page, size, controller.signal))).then(responses => {
      if (controller.signal.aborted) return;
      setFailed(groups.filter((_, index) => responses[index].status === 'rejected'));
      setData(responses.flatMap(response => response.status === 'fulfilled' ? [response.value] : []));
      setLoading(false);
    });
    return () => controller.abort();
  }, [q, tab, page, attempt]);

  if (loading) return <LoadingRows tab={tab} />;

  const total = data.reduce((sum, results) => sum + results.total, 0);
  let pages = 0;
  if (tab !== 'all' && data.length > 0) {
    pages = data[0].pages;
  }
  let countLabel = `${total.toLocaleString('vi-VN')} kết quả`;
  if (tab !== 'all' && page * PAGE_SIZE < total) {
    countLabel = `${page * PAGE_SIZE + 1}–${Math.min((page + 1) * PAGE_SIZE, total)} trên ${countLabel}`;
  }

  return <div>
    {failed.length > 0 && <p role="alert" className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
      Không tải được {failed.map(group => tabs[group].toLowerCase()).join(', ')}. <button type="button" onClick={() => { setLoading(true); retry(value => value + 1); }} className="font-semibold underline">Thử lại</button>
    </p>}
    {total > 0 && <p role="status" className="text-sm text-ink-muted"><strong className="text-ink">{countLabel}</strong>{q && <> cho “<span className="break-words">{q}</span>”</>}</p>}
    {!total && !failed.length && <div role="status" className="flex flex-col items-center gap-3 px-6 py-12 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-tint text-primary"><SearchX aria-hidden="true" className="size-8" /></span>
      <h2 className="text-lg font-bold wrap-anywhere text-ink">Không tìm thấy kết quả{q && ` cho “${q}”`}</h2>
      <p className="text-sm text-ink-muted">Thử từ khóa ngắn hơn hoặc chuyển sang nhóm khác.</p>
      {q && <Link href={searchUrl('', tab)} className={outlineAction}>Xóa từ khóa</Link>}
    </div>}

    {data.map(results => {
      if (!results.rows.length) return null;
      if (tab !== 'all') return <GroupRows key={results.group} results={results} />;

      const Icon = groupIcons[results.group];
      return <section key={results.group} aria-labelledby={`search-group-${results.group}`} className="mt-4 border-t border-slate-200 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h2 id={`search-group-${results.group}`} className="flex items-center gap-2.5 text-lg font-bold text-ink">
            <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />
            {tabs[results.group]}
          </h2>
          {results.total > results.rows.length && <Link href={searchUrl(q, results.group)} className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-primary hover:bg-tint focus-visible:outline-2 focus-visible:outline-primary">
            Xem tất cả ({results.total}) <ArrowRight aria-hidden="true" className="size-4" />
          </Link>}
        </div>
        <GroupRows results={results} />
      </section>;
    })}

    {pages > 1 && page < pages && <PaginationBar className="border-t border-slate-200 pt-4" currentPage={page + 1} totalPages={pages}
      onPrevious={() => router.push(searchUrl(q, tab, page - 1))} onNext={() => router.push(searchUrl(q, tab, page + 1))} />}
    {tab !== 'all' && page > 0 && total > 0 && page >= pages && <p className="py-6 text-center text-sm text-ink-muted">
      Trang này không có kết quả. <Link href={searchUrl(q, tab)} className="font-semibold text-primary underline">Về trang đầu</Link>
    </p>}
  </div>;
}

/** Bố cục chung của trang và khung chờ, để hai trạng thái không lệch nhau. */
function SearchShell({ q, tab, searchInput, children }: { q: string; tab: Tab | ''; searchInput: ReactNode; children: ReactNode }) {
  return <div className="flex-1 bg-slate-50">
    <PageHeader tone="plain" accent title="Kết quả tìm kiếm" description="Tra cứu bệnh viện và bài viết sức khỏe trên MedConnect." />
    <div className={`${publicContentWidth} py-6 pb-14 sm:pt-8`}>
      <section aria-label="Danh sách kết quả" className="min-h-[36rem] min-w-0 space-y-4 rounded-lg border border-slate-300 bg-white p-4 shadow-sm sm:p-6">
        <div className="border-b border-slate-200">
          <UnderlineTabs<Tab | ''> compact ariaLabel="Nhóm kết quả" current={tab} items={visibleTabs.map(key => ({ id: key, label: tabs[key], href: searchUrl(q, key) }))} />
        </div>
        {searchInput}
        {children}
      </section>
    </div>
  </div>;
}

/** Hiện trong lúc chưa đọc được URL (fallback của Suspense). */
export function SearchPageSkeleton() {
  return <SearchShell q="" tab="" searchInput={<SearchBarInput aria-label="Từ khóa tìm kiếm" placeholder={SEARCH_PLACEHOLDER} readOnly />}>
    <LoadingRows tab="hospitals" />
  </SearchShell>;
}

export function SearchPage() {
  const params = useSearchParams();
  const router = useRouter();
  const q = (params.get('q') ?? params.get('keyword') ?? params.get('specialty') ?? '').trim().slice(0, 255);
  const aliases: Record<string, Tab> = { hospital: 'hospitals', clinic: 'hospitals', doctor: 'doctors', ...Object.fromEntries(Object.keys(tabs).map(key => [key, key])) };
  const raw = params.get('type') || 'all';
  let tab: Tab = 'all';
  if (Object.hasOwn(aliases, raw)) {
    tab = aliases[raw];
  }
  const requestedPage = Number(params.get('page'));
  let page = 0;
  if (tab !== 'all' && Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= 10000) {
    page = requestedPage;
  }

  // Ô nhập giữ giá trị riêng; khi URL đổi từ nơi khác (nút Back, link) thì cập nhật lại theo URL.
  const [keyword, setKeyword] = useState(q);
  const [syncedQuery, setSyncedQuery] = useState(q);
  if (syncedQuery !== q) {
    setSyncedQuery(q);
    if (keyword.trim() !== q) setKeyword(q);
  }
  const search = useCallback((value: string) => router.replace(searchUrl(value, tab), { scroll: false }), [router, tab]);

  return <SearchShell q={q} tab={tab} searchInput={<form role="search" aria-label="Tìm trong danh mục" onSubmit={event => event.preventDefault()}>
    <AutoSearchBar aria-label="Từ khóa tìm kiếm" placeholder={SEARCH_PLACEHOLDER} maxLength={255}
      value={keyword} appliedValue={q} onValueChange={setKeyword} onSearch={search} />
  </form>}>
    <ResultList key={JSON.stringify([q, tab, page])} q={q} tab={tab} page={page} />
  </SearchShell>;
}
