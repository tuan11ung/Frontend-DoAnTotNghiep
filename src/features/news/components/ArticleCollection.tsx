'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { formatDisplayDate } from '@/src/shared/utils/date-format';
import type { PublicArticle } from '../../public-data/public-api';
import { ArticleImage } from './ArticleImage';

const card = 'group relative min-w-0 overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm transition-shadow hover:shadow-md focus-within:outline-2 focus-within:outline-primary';
// Link ở tiêu đề phủ cả thẻ (after:inset-0) nên bấm vào đâu cũng mở bài viết.
const titleLink = 'outline-none after:absolute after:inset-0 after:z-10 group-hover:text-primary';

function ArticleMeta({ article }: { article: PublicArticle }) {
  return <p className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
    <span className="rounded-full bg-tint px-2.5 py-0.5 font-semibold text-primary">{article.specialtyName || 'Sức khỏe tổng quát'}</span>
    {article.publishedAt && <time dateTime={article.publishedAt}>{formatDisplayDate(article.publishedAt)}</time>}
  </p>;
}

function ArticleCard({ article, large = false }: { article: PublicArticle; large?: boolean }) {
  let titleSize = 'line-clamp-3 text-base';
  if (large) {
    titleSize = 'text-xl sm:text-2xl';
  }
  return <article className={`${card} flex flex-col`}>
    <ArticleImage src={article.thumbnailUrl} title={article.title} priority={large} />
    <div className="flex flex-1 flex-col items-start gap-2.5 p-4 sm:p-5">
      <ArticleMeta article={article} />
      <h3 className={`font-bold leading-snug wrap-anywhere text-ink ${titleSize}`}><Link href={`/news/${article.id}`} className={titleLink}>{article.title}</Link></h3>
      {article.summary && <p className="line-clamp-2 text-sm leading-6 text-ink-muted">{article.summary}</p>}
      <p aria-hidden="true" className="mt-auto inline-flex items-center gap-1 pt-1 text-sm font-semibold text-primary">Đọc tiếp <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></p>
    </div>
  </article>;
}

/** Thẻ ngang cho hai bài phụ cạnh bài tiêu điểm. */
function SideArticle({ article }: { article: PublicArticle }) {
  return <article className={`${card} flex flex-1 items-center gap-4 p-3 sm:p-4`}>
    <div className="w-24 shrink-0 overflow-hidden rounded-lg sm:w-44">
      <ArticleImage src={article.thumbnailUrl} title={article.title} hideBadge />
    </div>
    <div className="min-w-0 space-y-2">
      <ArticleMeta article={article} />
      <h3 className="line-clamp-3 text-base font-bold leading-snug wrap-anywhere text-ink"><Link href={`/news/${article.id}`} className={titleLink}>{article.title}</Link></h3>
      {article.summary && <p className="hidden text-sm leading-6 text-ink-muted sm:line-clamp-2">{article.summary}</p>}
    </div>
  </article>;
}

function SectionTitle({ id, children }: { id: string; children: string }) {
  return <h2 id={id} className="flex items-center gap-2.5 text-lg font-bold text-ink sm:text-xl">
    <span aria-hidden="true" className="h-5 w-1 rounded-full bg-danger" />{children}
  </h2>;
}

export function ArticleCollection({ articles, featured }: { articles: PublicArticle[]; featured: boolean }) {
  let highlights: PublicArticle[] = [];
  let rest = articles;
  if (featured) {
    highlights = articles.slice(0, 3);
    rest = articles.slice(3);
  }
  let highlightColumns = '';
  if (highlights.length > 1) {
    highlightColumns = 'lg:grid-cols-2';
  }
  return <div className="space-y-10">
    {highlights.length > 0 && <section aria-labelledby="news-highlights-title" className="space-y-4">
      <SectionTitle id="news-highlights-title">Tiêu điểm sức khỏe</SectionTitle>
      <div className={`grid items-stretch gap-5 ${highlightColumns}`}>
        <ArticleCard article={highlights[0]} large />
        {highlights.length > 1 && <div className="flex flex-col gap-5">{highlights.slice(1).map(article => <SideArticle key={article.id} article={article} />)}</div>}
      </div>
    </section>}
    {rest.length > 0 && <section aria-labelledby="news-list-title" className="space-y-4">
      <SectionTitle id="news-list-title">{featured ? 'Bài viết mới nhất' : 'Danh sách bài viết'}</SectionTitle>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{rest.map(article => <ArticleCard key={article.id} article={article} />)}</div>
    </section>}
  </div>;
}
