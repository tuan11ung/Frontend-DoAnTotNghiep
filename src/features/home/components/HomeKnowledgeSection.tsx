'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import { HOME_POLICY_LINKS, HOME_RESOURCE_ARTICLES } from '../data/home-resources';
import type { PublicArticle } from '../../public-data/public-api';
import { useLoopCarousel, withLoopClones } from '@/src/shared/hooks/useLoopCarousel';
import { Reveal } from '@/src/shared/components/Reveal';
import { BODY_TEXT, DETAIL_TITLE, SECTION_LEAD, SECTION_TITLE } from './home-typography';

type InfoTab = 'HEALTH' | 'SYSTEM' | 'POLICY';

/** Số mục tối đa trong mỗi tab. */
const MAX_SHOWN = 3;
const FALLBACK_IMAGE = '/images/home/active-living.svg';
const TABS: { id: InfoTab; label: string }[] = [
  { id: 'HEALTH', label: 'Sức khỏe' },
  { id: 'SYSTEM', label: 'Về MedConnect' },
  { id: 'POLICY', label: 'BHYT & chính sách' },
];
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

/** Một mục trong carousel: bài viết (có ảnh) hoặc liên kết chính sách (không có ảnh). */
interface InfoSlide {
  id: string;
  title: string;
  excerpt: string | null;
  /** null: không có ảnh, hiển thị khối biểu tượng thay thế. */
  image: string | null;
  href: string;
  source: string;
  external: boolean;
}

function slidesFor(tab: InfoTab, published: PublicArticle[]): InfoSlide[] {
  if (tab === 'POLICY') {
    return HOME_POLICY_LINKS.map(policy => ({
      id: policy.href,
      title: policy.title,
      excerpt: policy.description,
      image: null,
      href: policy.href,
      source: policy.source,
      external: policy.external,
    })).slice(0, MAX_SHOWN);
  }

  const fromApi: InfoSlide[] = [];
  // Bài đăng từ CMS thuộc nhóm "Sức khỏe".
  if (tab === 'HEALTH') {
    for (const article of published) {
      let image = FALLBACK_IMAGE;
      if (article.thumbnailUrl) {
        image = article.thumbnailUrl;
      }
      let source = 'MedConnect';
      if (article.specialtyName) {
        source = article.specialtyName;
      }
      let excerpt: string | null = null;
      if (article.summary) {
        excerpt = article.summary;
      }
      fromApi.push({
        id: 'article-' + article.id,
        title: article.title,
        excerpt: excerpt,
        image: image,
        href: '/news/' + article.id,
        source: source,
        external: false,
      });
    }
  }

  const fromResources: InfoSlide[] = [];
  for (const resource of HOME_RESOURCE_ARTICLES) {
    if (resource.category === tab) {
      let excerpt: string | null = null;
      if (resource.excerpt) {
        excerpt = resource.excerpt;
      }
      fromResources.push({
        id: resource.id,
        title: resource.title,
        excerpt: excerpt,
        image: resource.image,
        href: resource.href,
        source: resource.source,
        external: resource.external,
      });
    }
  }
  return fromApi.concat(fromResources).slice(0, MAX_SHOWN);
}

function linkTarget(slide: InfoSlide): { target?: string; rel?: string } {
  if (slide.external) {
    return { target: '_blank', rel: 'noopener noreferrer' };
  }
  return {};
}

/** Ảnh bài viết từ CMS có thể hỏng link; khi lỗi thì quay về ảnh minh họa mặc định. */
function SlideImage({ src, sizes }: { src: string; sizes: string }) {
  const [current, setCurrent] = useState(src);
  return (
    <Image unoptimized src={current} alt="" fill sizes={sizes} className="object-cover"
      onError={() => { if (current !== FALLBACK_IMAGE) setCurrent(FALLBACK_IMAGE); }} />
  );
}

/** Khối thay cho ảnh khi mục không có ảnh (liên kết chính sách). */
function DocumentTile({ iconClass }: { iconClass: string }) {
  return (
    <div className="grid h-full w-full place-items-center bg-tint text-primary/50">
      <FileText aria-hidden="true" className={iconClass} strokeWidth={1} />
    </div>
  );
}

function SlideVisual({ slide, sizes, iconClass }: { slide: InfoSlide; sizes: string; iconClass: string }) {
  if (slide.image === null) {
    return <DocumentTile iconClass={iconClass} />;
  }
  return <SlideImage src={slide.image} sizes={sizes} />;
}

function InfoCarousel({ slides }: { slides: InfoSlide[] }) {
  const carousel = useLoopCarousel(slides.length);
  const strip = withLoopClones(slides);
  const slide = slides[carousel.current];
  const link = linkTarget(slide);

  let actionLabel = 'Đọc tiếp';
  if (slide.external) {
    actionLabel = 'Mở trang nguồn';
  }

  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100">
        <div className={carousel.trackClass} style={carousel.trackStyle} onTransitionEnd={carousel.handleSlideEnd}>
          {strip.map((item, position) => (
            <div key={`${position}-${item.id}`} className="relative h-full w-full shrink-0" aria-hidden={position !== carousel.position}>
              <SlideVisual slide={item} sizes="(max-width: 1024px) 100vw, 50vw" iconClass="size-24" />
            </div>
          ))}
        </div>

        {carousel.canMove && (
          <>
            <button type="button" onClick={() => carousel.moveBy(-1)} aria-label="Mục trước"
              className={`absolute top-1/2 left-3 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-slate-700 shadow hover:bg-white ${FOCUS}`}>
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <button type="button" onClick={() => carousel.moveBy(1)} aria-label="Mục tiếp theo"
              className={`absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-slate-700 shadow hover:bg-white ${FOCUS}`}>
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>
          </>
        )}
      </div>

      <div>
        {/* key đổi theo slide -> chữ mờ vào + trượt lên mỗi lần chuyển. */}
        <div key={slide.id} aria-live="polite" className="content-swap-in min-h-44">
          <p className="text-sm font-medium text-slate-600">{slide.source}</p>
          <h3 className={`mt-2 ${DETAIL_TITLE}`}>{slide.title}</h3>
          {slide.excerpt !== null && <p className={`mt-3 line-clamp-4 max-w-prose ${BODY_TEXT}`}>{slide.excerpt}</p>}
          <Link href={slide.href} target={link.target} rel={link.rel}
            className={`mt-5 inline-flex items-center gap-1.5 rounded-lg border border-navy bg-white px-5 py-2.5 text-sm font-bold text-navy transition-colors hover:bg-tint ${FOCUS}`}>
            {actionLabel}
            {slide.external ? <ArrowUpRight aria-hidden="true" className="size-4" /> : <ArrowRight aria-hidden="true" className="size-4" />}
          </Link>
        </div>

        {carousel.canMove && (
          <div role="group" aria-label="Chọn mục" className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
            {slides.map((item, i) => {
              const selected = i === carousel.current;
              let stateClass = 'border-transparent opacity-80 hover:opacity-100';
              if (selected) {
                stateClass = 'border-slate-900';
              }
              return (
                <button key={item.id} type="button" aria-pressed={selected} onClick={() => carousel.goTo(i)}
                  className={`min-w-0 text-left ${FOCUS}`}>
                  <span className={`relative block aspect-[4/3] overflow-hidden rounded-lg border-2 transition ${stateClass}`}>
                    <SlideVisual slide={item} sizes="(max-width: 640px) 30vw, 180px" iconClass="size-8" />
                  </span>
                  <span className="mt-2 line-clamp-2 block text-xs font-semibold text-slate-600 sm:text-sm">{item.title}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function HomeKnowledgeSection({ published }: { published: PublicArticle[] }) {
  const [tab, setTab] = useState<InfoTab>('HEALTH');
  const slides = slidesFor(tab, published);

  return <section id="home-knowledge" aria-labelledby="home-knowledge-title" className="scroll-mt-24 bg-white py-14 sm:py-20">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <Reveal className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="home-knowledge-title" className={SECTION_TITLE}>Thông tin hữu ích cho bạn</h2>
          <p className={`mt-3 ${SECTION_LEAD}`}>Kiến thức sức khỏe, hướng dẫn sử dụng, BHYT và chính sách cần biết trước khi đi khám.</p>
        </div>
        <Link href="/news" className={`inline-flex items-center gap-2 rounded-lg py-2 text-sm font-semibold text-primary hover:text-primary-pressed ${FOCUS}`}>Tất cả bài viết<ArrowRight aria-hidden="true" className="size-4" /></Link>
      </Reveal>

      <Reveal delay={100}>
        <div role="group" aria-label="Chọn nhóm thông tin" className="mb-6 flex flex-wrap gap-2">
          {TABS.map(item => <button key={item.id} type="button" aria-pressed={tab === item.id} onClick={() => setTab(item.id)}
            className={`rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors ${FOCUS} ${tab === item.id ? 'border-primary bg-primary text-white' : 'border-slate-200 text-slate-600 hover:border-tint-border hover:text-primary'}`}>{item.label}</button>)}
        </div>

        {slides.length > 0
          ? <InfoCarousel key={tab} slides={slides} />
          : <p className="rounded-2xl border border-slate-200 p-8 text-center text-sm font-medium text-slate-600">Chưa có nội dung trong mục này.</p>}
      </Reveal>
    </div>
  </section>;
}
