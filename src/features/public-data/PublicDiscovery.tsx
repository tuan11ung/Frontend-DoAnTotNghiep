'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Building2, Stethoscope } from 'lucide-react';
import { publicApi, type PublicHospital, type PublicDoctor, type PublicArticle } from './public-api';
import { DataTablePagination } from '@/src/shared/components/pagination';
import type { ApiPage } from '@/src/shared/lib/clinical-api';
import { ArticleCollection } from '../news/components/ArticleCollection';

type Kind = 'all' | 'hospitals' | 'doctors' | 'articles';
/** Đọc bộ lọc chuyên khoa trên URL; giá trị không phải số nguyên dương thì bỏ qua. */
function readSpecialtyId(value: string | null): number | undefined {
  const id = Number(value);
  if (Number.isSafeInteger(id) && id > 0) {
    return id;
  }
  return undefined;
}
const card = 'min-w-0 space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm';
export function PublicDiscovery({ kind = 'all', compact = false }: { kind?: Kind; compact?: boolean }) {
  const params = useSearchParams(); const router = useRouter();
  const keyword = compact ? '' : (params.get('keyword') ?? params.get('q') ?? '').slice(0, 255);
  const selected: Kind = kind === 'all' && !compact ? ({ doctor: 'doctors', doctors: 'doctors', hospital: 'hospitals', hospitals: 'hospitals', articles: 'articles' } as Record<string, Kind>)[params.get('type') ?? ''] ?? 'all' : kind;
  const news = !compact && kind === 'articles';
  // Lọc theo chuyên khoa chỉ áp dụng cho trang danh sách bệnh viện.
  let specialtyId: number | undefined = undefined;
  if (kind === 'hospitals') {
    specialtyId = readSpecialtyId(params.get('specialtyId'));
  }
  const specialtyName = (params.get('specialtyName') || 'đã chọn').slice(0, 255);
  function clearSpecialty() {
    const next = new URLSearchParams(params.toString());
    next.delete('specialtyId');
    next.delete('specialtyName');
    next.delete('page');
    router.push(`?${next}`);
  }
  const requestedSize = Number(params.get('size') ?? 12);
  const size = compact ? 3 : news && [12, 24, 48].includes(requestedSize) ? requestedSize : 12;
  const parsedPage = Number(params.get('page') ?? 0);
  const page = compact || !Number.isSafeInteger(parsedPage) || parsedPage < 0 || parsedPage > 10000 ? 0 : parsedPage;
  function goPage(nextPage: number) { const next = new URLSearchParams(params.toString()); next.set('page', String(nextPage)); router.push(`?${next}`); }
  function changePageSize(nextSize: number) { const next = new URLSearchParams(params.toString()); next.delete('page'); next.set('size', String(nextSize)); router.push(`?${next}`); }
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<{ hospitals?: ApiPage<PublicHospital>; doctors?: ApiPage<PublicDoctor>; articles?: ApiPage<PublicArticle>; key: string } | null>(null);
  const [error, setError] = useState(''); const key = `${selected}/${keyword}/${page}/${size}/${specialtyId}`;
  const articleId = compact ? null : params.get('article');
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([selected === 'all' || selected === 'hospitals' ? publicApi.hospitals(keyword, page, size, controller.signal, specialtyId) : undefined, selected === 'all' || selected === 'doctors' ? publicApi.doctors(keyword, page, size, controller.signal) : undefined, selected === 'all' || selected === 'articles' ? publicApi.articles(keyword, page, size, controller.signal) : undefined]).then(([hospitals, doctors, articles]) => { if (!controller.signal.aborted) { if (news && articles && page > 0 && page >= articles.totalPages) { const next = new URLSearchParams(window.location.search); next.set('page', String(Math.max(0, articles.totalPages - 1))); router.replace(`?${next}`, { scroll: false }); return; } setData({ hospitals, doctors, articles, key }); setError(''); } }).catch(e => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Không thể tải danh mục.'); });
    return () => controller.abort();
  }, [selected, keyword, page, size, specialtyId, news, revision, key, router]);
  useEffect(() => {
    if (articleId && /^[1-9]\d*$/.test(articleId) && Number.isSafeInteger(Number(articleId))) router.replace(`/news/${articleId}`);
  }, [articleId, router]);
  const current = data?.key === key ? data : null;
  const pages = [current?.hospitals, current?.doctors, current?.articles].filter(Boolean);
  return <div className="mx-auto w-full max-w-7xl space-y-7 px-4 py-8 sm:px-6"><h1 className="text-2xl font-extrabold text-slate-900">{compact ? 'Kết nối với cơ sở và bác sĩ' : kind === 'hospitals' ? 'Danh sách bệnh viện' : kind === 'articles' ? 'Tin tức & kiến thức sức khỏe' : 'Tìm kiếm cơ sở, bác sĩ và bài viết'}</h1>
    {!compact && <form className="flex flex-wrap gap-3" onSubmit={e => { e.preventDefault(); const next = new URLSearchParams(params.toString()); next.delete('page'); next.set('keyword', String(new FormData(e.currentTarget).get('keyword') ?? '').trim()); router.push(`?${next}`); }}><label className="min-w-0 flex-1 text-sm font-bold">Từ khóa<input type="search" maxLength={255} className="mt-2 w-full rounded-lg border bg-white px-4 py-3 font-normal" key={keyword} name="keyword" defaultValue={keyword} placeholder={news ? "Tìm bài viết, chủ đề sức khỏe..." : "Tên bệnh viện, bác sĩ, chuyên khoa hoặc bài viết"} /></label><button type="submit" className="self-end rounded-lg bg-primary px-5 py-3 text-sm font-bold text-white">Tìm kiếm</button></form>}
    {specialtyId !== undefined && <div className="flex flex-wrap items-center gap-3 text-sm">
      <p className="font-bold text-slate-900">Bệnh viện có khoa {specialtyName}</p>
      <button type="button" className="rounded-lg border bg-white px-3 py-1.5 text-slate-700" onClick={clearSpecialty}>Bỏ lọc</button>
    </div>}
    {!compact && kind === 'all' && <nav className="flex flex-wrap gap-3" aria-label="Loại kết quả">{(['all', 'hospitals', 'doctors', 'articles'] as Kind[]).map(k => <button type="button" key={k} aria-pressed={selected === k} className={`rounded-lg border px-4 py-2 text-sm ${selected === k ? 'bg-primary text-white' : 'bg-white text-slate-700'}`} onClick={() => { const next = new URLSearchParams(params.toString()); next.set('type', k); next.delete('page'); router.push(`?${next}`); }}>{{ all: 'Tất cả', hospitals: 'Bệnh viện', doctors: 'Bác sĩ', articles: 'Bài viết' }[k]}</button>)}</nav>}
    {error && <div role="alert" className="space-y-3 rounded-lg bg-rose-50 p-4 text-sm text-rose-700"><p>{error}</p><button type="button" className="font-bold" onClick={() => setRevision(v => v + 1)}>Thử lại</button></div>}{!current && !error && <p role="status">Đang tải dữ liệu…</p>}
    {current?.hospitals && <section className="space-y-4"><div className="flex justify-between"><h2 className="text-xl font-bold">Bệnh viện <span className="text-sm font-normal text-slate-500">({current.hospitals.totalElements})</span></h2>{compact && <Link href="/hospitals" className="text-sm font-bold text-primary">Xem tất cả →</Link>}</div><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{current.hospitals.content.map(h => <article key={h.id} className={card}><Building2 className="size-8 text-primary"/><h3 className="text-lg font-bold"><Link href={`/hospitals/${h.id}`} className="text-primary-pressed">{h.name}</Link></h3><p className="text-sm text-slate-600">{h.address || h.province || 'Chưa cập nhật địa chỉ'}</p>{h.hotline && <p className="text-sm">Hotline: {h.hotline}</p>}<Link href={`/hospitals/${h.id}`} className="inline-block text-sm font-bold text-primary">Xem chi tiết →</Link></article>)}</div>{!current.hospitals.content.length && <p className="text-sm text-slate-500">Không tìm thấy bệnh viện phù hợp.</p>}</section>}
    {current?.doctors && <section className="space-y-4"><h2 className="text-xl font-bold">Bác sĩ <span className="text-sm font-normal text-slate-500">({current.doctors.totalElements})</span></h2><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{current.doctors.content.map(d => <article key={d.id} className={card}><Stethoscope className="size-8 text-emerald-600"/><h3 className="text-lg font-bold"><Link href={`/doctors/${d.id}`} className="text-primary-pressed">{d.name}</Link></h3><p className="text-sm text-slate-600">{d.qualification || 'Bác sĩ'} · {d.specialtyName || 'Chuyên khoa chưa cập nhật'}</p><p className="text-sm">{d.hospitalName}</p><Link href={`/doctors/${d.id}`} className="inline-block text-sm font-bold text-primary">Xem thông tin & đặt khám →</Link></article>)}</div>{!current.doctors.content.length && <p className="text-sm text-slate-500">Không tìm thấy bác sĩ phù hợp.</p>}</section>}
    {current?.articles && <section className="space-y-4"><div className="flex justify-between"><h2 className="text-xl font-bold">Bài viết <span className="text-sm font-normal text-slate-500">({current.articles.totalElements})</span></h2>{compact && <Link href="/news" className="text-sm font-bold text-primary">Xem tất cả →</Link>}</div><ArticleCollection articles={current.articles.content} featured={news && page === 0 && !keyword} />{!current.articles.content.length && <p className="text-sm text-slate-500">Chưa có bài viết phù hợp được xuất bản.</p>}</section>}
    {news && current?.articles && <DataTablePagination pageIndex={page} pageSize={size} totalRecords={current.articles.totalElements} pageSizeOptions={[12, 24, 48]} ariaLabel="Phân trang bài viết tin tức" recordLabel="bài viết" pageSizeLabel="Số bài" pageSizeAriaLabel="Số bài viết mỗi trang" className="rounded-xl border border-slate-200" onPageChange={goPage} onPageSizeChange={changePageSize} />}
    {!compact && !news && current && <div className="flex justify-center gap-6 text-sm font-semibold"><button type="button" disabled={!page} onClick={() => goPage(page - 1)}>Trang trước</button><span>Trang {page + 1}</span><button type="button" disabled={pages.every(p => !p || p.last || (page + 1) * p.size >= p.totalElements)} onClick={() => goPage(page + 1)}>Trang sau</button></div>}

  </div>;
}
