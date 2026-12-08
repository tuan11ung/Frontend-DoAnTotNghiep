'use client';

import { createElement, useEffect, useState } from 'react';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import {
  Activity, Baby, Bone, Brain, ChevronLeft, ChevronRight, Droplet, Ear, Eye, HeartPulse, Smile, Stethoscope, Wind,
} from 'lucide-react';
import { publicApi, type PublicSpecialty } from '@/src/features/public-data/public-api';
import { Reveal } from '@/src/shared/components/Reveal';
import { useLoopCarousel, withLoopClones } from '@/src/shared/hooks/useLoopCarousel';
import { BODY_TEXT, BUTTON_PRIMARY, DETAIL_TITLE, SECTION_LEAD, SECTION_TITLE } from '@/src/shared/styles/public-typography';

/** Mỗi trang: 12 khoa (3 cột x 4 hàng; màn hình hẹp là 2 cột x 6 hàng). */
const CARDS_PER_PAGE = 12;

/** Chuyên khoa được chọn sẵn và đứng đầu danh sách. */
const DEFAULT_SPECIALTY_CODE = 'GENERAL_INTERNAL';

/** Giống Map<String, Icon> trong Java: mã chuyên khoa -> icon. */
const ICON_BY_CODE: Record<string, LucideIcon> = {
  CARDIOLOGY: HeartPulse,
  PULMONOLOGY: Wind,
  GASTROENTEROLOGY: Activity,
  NEUROLOGY: Brain,
  NEUROSURGERY: Brain,
  PSYCHIATRY: Brain,
  RHEUMATOLOGY: Bone,
  ORTHOPEDICS: Bone,
  HEMATOLOGY: Droplet,
  OPHTHALMOLOGY: Eye,
  ENT: Ear,
  DENTISTRY: Smile,
  PEDIATRICS: Baby,
};

type LoadStatus = 'loading' | 'ready' | 'error';

function iconFor(code: string): LucideIcon {
  const icon = ICON_BY_CODE[code];
  if (icon) {
    return icon;
  }
  return Stethoscope;
}

/** createElement(Icon, props) cho kết quả giống viết <Icon {...props} />, khi Icon được chọn lúc chạy. */
function SpecialtyIcon({ code, className }: { code: string; className: string }) {
  return createElement(iconFor(code), { className, 'aria-hidden': true });
}

/** Đưa chuyên khoa mặc định lên đầu, các khoa còn lại giữ nguyên thứ tự. */
function putDefaultFirst(list: PublicSpecialty[]): PublicSpecialty[] {
  const first = list.filter(item => item.code === DEFAULT_SPECIALTY_CODE);
  const others = list.filter(item => item.code !== DEFAULT_SPECIALTY_CODE);
  return [...first, ...others]; // ... = nối hai danh sách (như addAll)
}

function hospitalsHref(specialty: PublicSpecialty): string {
  const name = encodeURIComponent(specialty.name);
  return `/hospitals?specialtyId=${specialty.id}&specialtyName=${name}`;
}

function descriptionOf(specialty: PublicSpecialty): string {
  if (specialty.description) {
    return specialty.description;
  }
  return 'Chuyên khoa này chưa có mô tả.';
}

/** Chia danh sách thành từng trang CARDS_PER_PAGE phần tử (trang cuối có thể ít hơn). */
function splitIntoPages(list: PublicSpecialty[]): PublicSpecialty[][] {
  const pages: PublicSpecialty[][] = [];
  for (let start = 0; start < list.length; start += CARDS_PER_PAGE) {
    pages.push(list.slice(start, start + CARDS_PER_PAGE));
  }
  return pages;
}

/**
 * Khoa đang hiển thị trong card mô tả: khoa đã bấm nếu nó nằm ở trang đang xem,
 * ngược lại là khoa đầu của trang đó. Nhờ vậy card luôn đi theo trang khi bấm trái/phải.
 */
function pickSelected(page: PublicSpecialty[], selectedId: number | null): PublicSpecialty | null {
  if (page.length === 0) {
    return null;
  }
  for (const item of page) {
    if (item.id === selectedId) {
      return item;
    }
  }
  return page[0];
}

function tileClass(isSelected: boolean): string {
  const base = 'flex h-14 w-full min-w-0 items-center gap-2.5 rounded-xl border px-3 sm:gap-3 sm:px-4 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy';
  if (isSelected) {
    return `${base} border-navy bg-tint text-navy`;
  }
  return `${base} border-tint-border bg-white text-ink hover:border-primary/40 hover:bg-tint`;
}

/** Giống nút trái/phải của carousel "Khám phá bệnh viện", thêm viền vì nằm trên nền trắng. */
const ARROW_CLASS = 'size-9 shrink-0 place-items-center rounded-full border border-tint-border bg-white text-ink-muted shadow-sm hover:bg-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy';

/** Tên và mô tả trong card bên phải. key đổi thì chữ mờ vào lại. */
function SpecialtyDetail({ specialty }: { specialty: PublicSpecialty }) {
  return (
    <div key={specialty.id} className="fade-swap-in">
      <h3 className={`line-clamp-2 ${DETAIL_TITLE}`}>{specialty.name}</h3>
      {/* Tối đa 5 dòng để chữ nằm gọn trong card cao cố định. */}
      <p className={`mt-3 line-clamp-5 ${BODY_TEXT}`}>{descriptionOf(specialty)}</p>
    </div>
  );
}

export function HomeSpecialtiesSection() {
  const [specialties, setSpecialties] = useState<PublicSpecialty[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [attempt, setAttempt] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Carousel đặt ở đây (không nằm trong lưới) để card mô tả biết trang đang xem.
  const pages = splitIntoPages(specialties);
  const carousel = useLoopCarousel(pages.length);
  const slides = withLoopClones(pages);

  // useEffect: chạy sau khi vẽ giao diện, và chạy lại khi "attempt" đổi (bấm Thử lại).
  useEffect(() => {
    const controller = new AbortController();
    publicApi.specialties(controller.signal)
      .then(page => {
        if (controller.signal.aborted) {
          return;
        }
        setSpecialties(putDefaultFirst(page.content));
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStatus('error');
        }
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = () => {
    setStatus('loading');
    setAttempt(attempt + 1);
  };

  let currentPage: PublicSpecialty[] = [];
  if (pages.length > 0) {
    currentPage = pages[carousel.current];
  }
  const selected = pickSelected(currentPage, selectedId);

  let body = null;
  if (status === 'loading') {
    body = <p role="status" className="mt-8 text-sm font-medium text-ink-muted">Đang tải chuyên khoa…</p>;
  } else if (status === 'error') {
    body = (
      <p role="status" className="mt-8 text-sm font-medium text-ink-muted">
        Chưa tải được chuyên khoa.{' '}
        <button type="button" className="font-semibold text-primary underline" onClick={retry}>Thử lại</button>
      </p>
    );
  } else if (selected === null) {
    body = <p role="status" className="mt-8 text-sm font-medium text-ink-muted">Chưa có chuyên khoa trong danh mục.</p>;
  } else {
    body = (
      <Reveal delay={100} className="mt-8">
        {/* Cột phải cố định 24rem; lưới cao cố định nhờ thẻ cao h-14. */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
          <div className="flex min-w-0 flex-col">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              {carousel.canMove ? (
                <button type="button" aria-label="Trang chuyên khoa trước" onClick={() => carousel.moveBy(-1)} className={`hidden place-items-center sm:grid ${ARROW_CLASS}`}>
                  <ChevronLeft aria-hidden="true" className="size-5" />
                </button>
              ) : null}
              <div className="min-w-0 flex-1 overflow-hidden">
                <div className={carousel.trackClass} style={carousel.trackStyle} onTransitionEnd={carousel.handleSlideEnd}>
                  {slides.map((page, slot) => (
                    // inert: trang ngoài khung không bấm được và không nhận focus bàn phím.
                    <div key={slot} inert={slot !== carousel.position} className="grid w-full shrink-0 auto-rows-min grid-cols-2 content-start gap-3 p-0.5 sm:grid-cols-3">
                      {page.map(item => {
                        const isSelected = item.id === selected.id;
                        return (
                          <button key={item.id} type="button" aria-pressed={isSelected} onClick={() => setSelectedId(item.id)} className={tileClass(isSelected)}>
                            <SpecialtyIcon code={item.code} className="size-5 shrink-0 text-primary" />
                            <span className="line-clamp-2 leading-snug">{item.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
              {carousel.canMove ? (
                <button type="button" aria-label="Trang chuyên khoa tiếp theo" onClick={() => carousel.moveBy(1)} className={`hidden place-items-center sm:grid ${ARROW_CLASS}`}>
                  <ChevronRight aria-hidden="true" className="size-5" />
                </button>
              ) : null}
            </div>
            {/* Mobile: mũi tên nằm hai bên số trang để lưới đủ rộng cho tên khoa; từ sm mũi tên ở hai bên lưới. */}
            {carousel.canMove ? (
              <div className="mt-4 flex h-11 items-center justify-center gap-4">
                <button type="button" aria-label="Trang chuyên khoa trước" onClick={() => carousel.moveBy(-1)} className={`grid place-items-center sm:hidden ${ARROW_CLASS}`}>
                  <ChevronLeft aria-hidden="true" className="size-5" />
                </button>
                <p className="text-sm font-medium text-ink-muted tabular-nums">
                  Trang {carousel.current + 1} / {pages.length}
                </p>
                <button type="button" aria-label="Trang chuyên khoa tiếp theo" onClick={() => carousel.moveBy(1)} className={`grid place-items-center sm:hidden ${ARROW_CLASS}`}>
                  <ChevronRight aria-hidden="true" className="size-5" />
                </button>
              </div>
            ) : null}
          </div>

          {/* Card cao cố định (desktop bằng lưới 4 hàng); nút nằm ngoài card, ngang hàng số trang. */}
          <div className="flex min-w-0 flex-col gap-4">
            <aside aria-live="polite" className="h-72 min-w-0 overflow-hidden rounded-2xl border border-tint-border bg-tint p-6 sm:px-7 lg:h-[16.5rem]">
              <SpecialtyDetail specialty={selected} />
            </aside>
            <Link href={hospitalsHref(selected)} className={`${BUTTON_PRIMARY} h-11 w-full items-center justify-center`}>
              Tìm bệnh viện có khoa này
            </Link>
          </div>
        </div>
      </Reveal>
    );
  }

  return (
    <section aria-labelledby="specialties-title" className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <h2 id="specialties-title" className={SECTION_TITLE}>Chuyên khoa</h2>
          <p className={`mt-3 max-w-xl ${SECTION_LEAD}`}>Chọn chuyên khoa để xem mô tả và tìm bệnh viện phù hợp.</p>
        </Reveal>
        {body}
      </div>
    </section>
  );
}
