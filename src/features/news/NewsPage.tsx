'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Newspaper } from 'lucide-react';
import { publicApi, type PublicArticle } from '../public-data/public-api';
import type { ApiPage } from '@/src/shared/lib/clinical-api';
import { AutoSearchBar } from '@/src/shared/components/AutoSearchBar';
import { DataTablePagination } from '@/src/shared/components/pagination';
import { PageHeader } from '@/src/shared/components/layout/PageHeader';
import { publicContentWidth } from '@/src/shared/components/layout/public-content-width';
import { ArticleCollection } from './components/ArticleCollection';

const PAGE_SIZES = [12, 24, 48];

function LoadingCards() {
  return <div role="status" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
    <span className="sr-only">Đang tải bài viết…</span>
    {[1, 2, 3, 4, 5, 6].map(item => <div key={item} aria-hidden="true" className="animate-pulse overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="aspect-[16/10] bg-slate-100" />
      <div className="space-y-3 p-5"><div className="h-3 w-1/3 rounded bg-slate-100" /><div className="h-4 w-5/6 rounded bg-slate-200" /><div className="h-3 w-full rounded bg-slate-100" /></div>
    </div>)}
  </div>;
}

export function NewsPage() {
  const params = useSearchParams();
  const router = useRouter();
  const query = (params.get('keyword') ?? params.get('q') ?? '').trim().slice(0, 255);
  let size = Number(params.get('size') ?? PAGE_SIZES[0]);
  if (!PAGE_SIZES.includes(size)) size = PAGE_SIZES[0];
  let page = Number(params.get('page') ?? 0);
  if (!Number.isSafeInteger(page) || page < 0 || page > 10000) page = 0;
  const articleId = params.get('article');

  // Ô nhập giữ giá trị riêng; khi URL đổi từ nơi khác (nút Back, link) thì cập nhật lại theo URL.
  const [keyword, setKeyword] = useState(query);
  const [syncedQuery, setSyncedQuery] = useState(query);
  if (syncedQuery !== query) {
    setSyncedQuery(query);
    if (keyword.trim() !== query) setKeyword(query);
  }

  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; data?: ApiPage<PublicArticle>; error?: string } | null>(null);
  const key = JSON.stringify([query, page, size, attempt]);
  let current: typeof result = null;
  if (result && result.key === key) current = result;

  useEffect(() => {
    const controller = new AbortController();
    publicApi.articles(query, page, size, controller.signal).then(data => {
      if (controller.signal.aborted) return;
      // Số trang trên URL vượt quá dữ liệu thì quay về trang cuối.
      if (page > 0 && page >= data.totalPages) {
        const next = new URLSearchParams(window.location.search);
        next.set('page', String(Math.max(0, data.totalPages - 1)));
        router.replace(`/news?${next}`, { scroll: false });
        return;
      }
      setResult({ key, data });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ key, error: error instanceof Error ? error.message : 'Không thể tải bài viết.' });
    });
    return () => controller.abort();
  }, [query, page, size, key, router]);

  // Link cũ dạng /news?article=ID chuyển sang trang chi tiết.
  useEffect(() => {
    if (articleId && /^[1-9]\d*$/.test(articleId) && Number.isSafeInteger(Number(articleId))) router.replace(`/news/${articleId}`);
  }, [articleId, router]);

  const search = useCallback((value: string) => {
    const next = new URLSearchParams(window.location.search);
    next.delete('page');
    next.delete('q');
    if (value) next.set('keyword', value);
    else next.delete('keyword');
    router.replace(`/news?${next}`, { scroll: false });
  }, [router]);

  function changeParam(name: 'page' | 'size', value: number) {
    const next = new URLSearchParams(params.toString());
    if (name === 'size') next.delete('page');
    next.set(name, String(value));
    router.push(`/news?${next}`);
  }

  const data = current?.data;

  return <div className="flex-1 bg-slate-50">
    <PageHeader tone="plain" accent title="Tin tức & kiến thức sức khỏe" description="Bài viết y khoa giúp bạn chủ động chăm sóc sức khỏe cho mình và người thân."
      actions={<form role="search" aria-label="Tìm bài viết" className="w-full md:w-96" onSubmit={event => event.preventDefault()}>
        <AutoSearchBar aria-label="Từ khóa bài viết" placeholder="Tìm bài viết, chủ đề sức khỏe…" maxLength={255}
          value={keyword} appliedValue={query} onValueChange={setKeyword} onSearch={search} />
      </form>} />
    <div className={`${publicContentWidth} space-y-6 py-6 pb-14 sm:pt-8`}>
      {current?.error && <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
        <span>{current.error}</span><button type="button" className="font-bold underline" onClick={() => setAttempt(value => value + 1)}>Thử lại</button>
      </div>}
      {!current && <LoadingCards />}
      {data && query && data.totalElements > 0 && <p role="status" className="text-sm text-ink-muted"><strong className="text-ink">{data.totalElements} bài viết</strong> cho “<span className="break-words">{query}</span>”</p>}
      {data && data.content.length === 0 && <div role="status" className="flex flex-col items-center gap-3 rounded-lg border border-slate-300 bg-white px-6 py-14 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-tint text-primary"><Newspaper aria-hidden="true" className="size-8" /></span>
        <h2 className="text-lg font-bold text-ink">Chưa có bài viết phù hợp</h2>
        <p className="text-sm text-ink-muted">Thử từ khóa ngắn hơn hoặc một chủ đề khác.</p>
      </div>}
      {data && data.content.length > 0 && <>
        <ArticleCollection articles={data.content} featured={page === 0 && !query} />
        <DataTablePagination pageIndex={page} pageSize={size} totalRecords={data.totalElements} pageSizeOptions={PAGE_SIZES}
          ariaLabel="Phân trang bài viết tin tức" recordLabel="bài viết" pageSizeLabel="Số bài" pageSizeAriaLabel="Số bài viết mỗi trang"
          className="rounded-lg border border-slate-300 bg-white" onPageChange={next => changeParam('page', next)} onPageSizeChange={next => changeParam('size', next)} />
      </>}
    </div>
  </div>;
}
