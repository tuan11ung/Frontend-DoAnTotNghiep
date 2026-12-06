'use client';

import {useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {Building2, ChevronLeft, ChevronRight, MapPin} from 'lucide-react';
import type {PublicHospital} from '../../public-data/public-api';
import {Reveal} from '@/src/shared/components/Reveal';
import {useLoopCarousel, withLoopClones} from '@/src/shared/hooks/useLoopCarousel';

/** Số bệnh viện tối đa hiển thị trong carousel. */
const MAX_SHOWN = 3;

/**
 * Ảnh thật của từng bệnh viện, khớp theo tên.
 * Từ khóa viết thường, không dấu. Bệnh viện không khớp sẽ dùng ảnh minh họa.
 */
const HOSPITAL_PHOTOS: { keywords: string[]; src: string }[] = [
    {keywords: ['bach mai'], src: '/images/home/bv-bach-mai.jpg'},
    {keywords: ['dai hoc y ha noi'], src: '/images/home/bv-dh-y-ha-noi.jpg'},
    {keywords: ['tan trieu', 'k trung uong', 'benh vien k'], src: '/images/home/bv-k-tan-trieu.jpg'},
    {keywords: ['tam anh'], src: '/images/home/bv-tam-anh.png'},
];

/** Ảnh dùng cho bệnh viện chưa có ảnh riêng (hiện kèm nhãn "Ảnh minh họa"). */
const ILLUSTRATIONS = HOSPITAL_PHOTOS.map((photo) => photo.src);

const LEVEL_LABELS: Record<string, string> = {
    CENTRAL: 'Tuyến trung ương',
    PROVINCIAL: 'Tuyến tỉnh',
    DISTRICT: 'Tuyến huyện',
};

type HospitalPhoto = { src: string; isReal: boolean };
type Status = 'loading' | 'ready' | 'error';

/** Bỏ dấu tiếng Việt và viết thường để so khớp tên. */
function normalize(text: string): string {
    return text
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase();
}

function findRealPhoto(hospitalName: string): string | null {
    const name = normalize(hospitalName);
    for (const photo of HOSPITAL_PHOTOS) {
        for (const keyword of photo.keywords) {
            if (name.includes(keyword)) {
                return photo.src;
            }
        }
    }
    return null;
}

function photoFor(hospital: PublicHospital, position: number): HospitalPhoto {
    const realSrc = findRealPhoto(hospital.name);
    if (realSrc !== null) {
        return {src: realSrc, isReal: true};
    }
    // Chia lấy dư để không bao giờ vượt quá số ảnh minh họa đang có.
    return {src: ILLUSTRATIONS[position % ILLUSTRATIONS.length], isReal: false};
}

/** Đưa bệnh viện có ảnh thật lên trước, giữ thứ tự trong từng nhóm. */
function pickShownHospitals(hospitals: PublicHospital[]): PublicHospital[] {
    const withPhoto: PublicHospital[] = [];
    const withoutPhoto: PublicHospital[] = [];
    for (const hospital of hospitals) {
        if (findRealPhoto(hospital.name) !== null) {
            withPhoto.push(hospital);
        } else {
            withoutPhoto.push(hospital);
        }
    }
    return withPhoto.concat(withoutPhoto).slice(0, MAX_SHOWN);
}

function isBlank(value: string | null): boolean {
    return value === null || value.trim() === '';
}

function HospitalPhotoImage({photo, sizes}: { photo: HospitalPhoto; sizes: string }) {
    const [failed, setFailed] = useState(false);
    if (failed) {
        return (
            <div className="grid h-full w-full place-items-center bg-brand-50 text-brand-300">
                <Building2 className="size-10" strokeWidth={1}/>
            </div>
        );
    }
    // Tên bệnh viện đã có ở dạng chữ nên alt để trống, tránh đọc lặp.
    return (
        <Image src={photo.src} alt="" fill sizes={sizes} className="object-cover"
               onError={() => setFailed(true)}/>
    );
}

const SECTION_CLASS = 'scroll-mt-24 border-y border-brand-100/60 bg-slate-50 py-12 sm:py-16';

function SectionHeading() {
    return (
        <>
            <h2 id="hospital-network-title"
                className="text-2xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Khám phá bệnh viện trong hệ thống
            </h2>
            <p className="mt-4 max-w-prose text-base leading-relaxed text-slate-600">
                Xem tuyến và địa chỉ của từng bệnh viện trước khi chọn nơi khám cho bạn và gia đình.
            </p>
        </>
    );
}

/** Khung giữ chỗ khi đang tải, cao gần bằng bản thật để trang không bị nhảy. */
function LoadingSkeleton() {
    return (
        <div aria-hidden="true"
             className="grid animate-pulse items-start gap-8 motion-reduce:animate-none lg:grid-cols-2 lg:gap-12">
            <div className="aspect-[4/3] rounded-2xl bg-slate-200"/>
            <div className="space-y-4">
                <div className="h-8 w-3/4 rounded bg-slate-200"/>
                <div className="h-4 w-full rounded bg-slate-200"/>
                <div className="grid grid-cols-3 gap-3 pt-2 sm:gap-4">
                    <div className="aspect-[4/3] rounded-lg bg-slate-200"/>
                    <div className="aspect-[4/3] rounded-lg bg-slate-200"/>
                    <div className="aspect-[4/3] rounded-lg bg-slate-200"/>
                </div>
            </div>
            <div className="h-11 w-48 justify-self-center rounded-lg bg-slate-200 lg:col-span-2"/>
        </div>
    );
}

function AllHospitalsLink() {
    return (
        <Link href="/hospitals"
              className="inline-flex items-center rounded-lg bg-brand-700 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700">
            Xem tất cả bệnh viện
        </Link>
    );
}

export function HospitalNetworkSection({hospitals, status}: { hospitals: PublicHospital[]; status: Status }) {
    const shown = pickShownHospitals(hospitals);
    const carousel = useLoopCarousel(shown.length);

    if (status === 'loading') {
        return (
            <section id="hospital-network" aria-busy="true" aria-label="Bệnh viện trong hệ thống"
                     className={SECTION_CLASS}>
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><LoadingSkeleton/></div>
            </section>
        );
    }

    if (shown.length === 0) {
        // Thông báo lỗi và nút thử lại do <Notice> ở HomePage hiển thị.
        return (
            <section id="hospital-network" aria-labelledby="hospital-network-title" className={SECTION_CLASS}>
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <SectionHeading/>
                    <div className="mt-6"><AllHospitalsLink/></div>
                </div>
            </section>
        );
    }

    const count = shown.length;
    const current = carousel.current;
    const hospital = shown[current];
    const canMove = carousel.canMove;
    const position = carousel.position;
    const slides = withLoopClones(shown);

    let levelLabel: string | null = null;
    if (hospital.level !== null && LEVEL_LABELS[hospital.level] !== undefined) {
        levelLabel = LEVEL_LABELS[hospital.level];
    }

    return (
        <section id="hospital-network" aria-labelledby="hospital-network-title" className={SECTION_CLASS}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
                    {/* Ảnh lớn: các ảnh xếp thành một dải ngang, trượt bằng translateX */}
                    <Reveal variant="settle" className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100">
                        <div className={carousel.trackClass} style={carousel.trackStyle}
                             onTransitionEnd={carousel.handleSlideEnd}>
                            {slides.map((item, slot) => (
                                <div key={`${slot}-${item.id}`} className="relative h-full w-full shrink-0"
                                     aria-hidden={slot !== position}>
                                    <HospitalPhotoImage photo={photoFor(item, (slot - 1 + count) % count)}
                                                        sizes="(max-width: 1024px) 100vw, 50vw"/>
                                </div>
                            ))}
                        </div>

                        <div
                            className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent px-5 pt-16 pb-5 text-white">
                            <div className="pointer-events-auto" aria-live="polite">
                                {levelLabel !== null && (
                                    <p className="text-sm font-medium text-white/85">{levelLabel}</p>
                                )}
                                <h3 className="text-lg font-extrabold sm:text-xl">
                                    <Link href={`/hospitals/${hospital.id}`}
                                          className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                                        {hospital.name}
                                    </Link>
                                </h3>
                                {!isBlank(hospital.address) && (
                                    <p className="mt-1 flex items-start gap-1.5 text-sm text-white/85">
                                        <MapPin className="mt-0.5 size-4 shrink-0"/>
                                        {hospital.address}
                                    </p>
                                )}
                            </div>
                        </div>

                        {!photoFor(hospital, current).isReal && (
                            <span
                                className="absolute top-3 right-3 rounded-md bg-slate-900/50 px-2 py-1 text-xs font-medium text-white">
                                Ảnh minh họa
                            </span>
                        )}

                        {canMove && (
                            <>
                                <button type="button" onClick={() => carousel.moveBy(-1)} aria-label="Bệnh viện trước"
                                        className="absolute top-1/2 left-3 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-slate-700 shadow hover:bg-white focus-visible:outline-2 focus-visible:outline-brand-700">
                                    <ChevronLeft className="size-5"/>
                                </button>
                                <button type="button" onClick={() => carousel.moveBy(1)} aria-label="Bệnh viện tiếp theo"
                                        className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-slate-700 shadow hover:bg-white focus-visible:outline-2 focus-visible:outline-brand-700">
                                    <ChevronRight className="size-5"/>
                                </button>
                            </>
                        )}
                    </Reveal>

                    {/* Tiêu đề, mô tả và hàng ảnh nhỏ để chọn */}
                    <div>
                        <Reveal delay={200}><SectionHeading/></Reveal>
                        <div role="group" aria-label="Chọn bệnh viện" className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
                            {shown.map((item, i) => {
                                const selected = i === current;
                                let stateClass = 'border-transparent opacity-80 hover:opacity-100';
                                if (selected) {
                                    stateClass = 'border-slate-900';
                                }
                                return (
                                    <Reveal key={item.id} delay={350 + i * 80} className="min-w-0">
                                    <button type="button" aria-pressed={selected}
                                            onClick={() => carousel.goTo(i)}
                                            className="block w-full min-w-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700">
                                        <span
                                            className={`relative block aspect-[4/3] overflow-hidden rounded-lg border-2 transition ${stateClass}`}>
                                            <HospitalPhotoImage photo={photoFor(item, i)}
                                                                sizes="(max-width: 640px) 30vw, 180px"/>
                                        </span>
                                        <span className="mt-2 block truncate text-xs font-semibold text-slate-600 sm:text-sm">
                                            {item.name}
                                        </span>
                                    </button>
                                    </Reveal>
                                );
                            })}
                        </div>
                    </div>
                </div>
                <div className="mt-10 text-center"><AllHospitalsLink/></div>
            </div>
        </section>
    );
}
