import type {LucideIcon} from 'lucide-react';
import {BadgeCheck, CalendarClock, MessageSquareText, ReceiptText} from 'lucide-react';
import {useRevealOnScroll} from '@/src/shared/hooks/useRevealOnScroll';

type Reason = {
    icon: LucideIcon;
    /** Màu nền + màu icon của ô icon. */
    tone: string;
    title: string;
    description: string;
};

/** Chỉ nêu những gì ứng dụng đang làm được. */
const REASONS: Reason[] = [
    {
        icon: CalendarClock,
        tone: 'bg-brand-50 text-brand-700',
        title: 'Đặt lịch theo khung giờ còn chỗ',
        description: 'Chọn bệnh viện, chuyên khoa và giờ khám còn trống, nhận phiếu khám trước khi đến.',
    },
    {
        icon: BadgeCheck,
        tone: 'bg-emerald-50 text-emerald-700',
        title: 'Bệnh viện trong danh mục chính thức',
        description: 'Xem tuyến, địa chỉ và giờ làm việc của từng bệnh viện trước khi chọn nơi khám.',
    },
    {
        icon: ReceiptText,
        tone: 'bg-amber-50 text-amber-700',
        title: 'Đặt khám có BHYT',
        description: 'Có luồng đặt khám dùng thẻ BHYT, nhập thông tin thẻ ngay khi đặt lịch.',
    },
    {
        icon: MessageSquareText,
        tone: 'bg-slate-100 text-slate-700',
        title: 'Gợi ý chuyên khoa bằng chatbot',
        description: 'Mô tả triệu chứng để được gợi ý nên khám chuyên khoa nào.',
    },
];

const EASE = 'ease-[cubic-bezier(0.22,1,0.36,1)]';
const CARD_STEP_MS = 100;
const HEADING_LEAD_MS = 150;
const ICON_LAG_MS = 150;

/** Class cho phần tử hiện lên: mờ + thấp hơn 24px -> rõ nét + về đúng chỗ. */
function revealClass(armed: boolean, shown: boolean, hiddenExtra: string, shownExtra: string): string {
    if (!armed) {
        return '';
    }
    if (shown) {
        return `transition duration-700 ${EASE} opacity-100 ${shownExtra}`;
    }
    return `transition duration-700 ${EASE} opacity-0 ${hiddenExtra}`;
}

export function WhyChooseSection() {
    const {ref, armed, shown} = useRevealOnScroll<HTMLDivElement>(0.2);

    return (
        <section id="why-medconnect" aria-labelledby="why-medconnect-title" className="scroll-mt-24 bg-white py-14 sm:py-20">
            <div ref={ref} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className={`mx-auto mb-10 max-w-2xl text-center sm:mb-14 ${revealClass(armed, shown, 'translate-y-6', 'translate-y-0')}`}>
                    <h2 id="why-medconnect-title"
                        className="text-2xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        Vì sao nên chọn MedConnect?
                    </h2>
                    <p className="mt-4 text-base leading-relaxed text-slate-600">
                        Đặt lịch khám trực tuyến giúp bạn chủ động thời gian, chọn đúng chuyên khoa và biết rõ nơi
                        mình sẽ đến khám.
                    </p>
                </div>

                <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {REASONS.map((reason, index) => {
                        const Icon = reason.icon;
                        const cardDelay = HEADING_LEAD_MS + index * CARD_STEP_MS;
                        return (
                            <li key={reason.title}
                                style={{transitionDelay: `${cardDelay}ms`}}
                                className={`rounded-2xl border border-slate-200 bg-white p-6 ${revealClass(armed, shown, 'translate-y-6', 'translate-y-0')}`}>
                                <span style={{transitionDelay: `${cardDelay + ICON_LAG_MS}ms`}}
                                      className={`mb-5 grid size-12 place-items-center rounded-xl ${reason.tone} ${revealClass(armed, shown, 'scale-85', 'scale-100')}`}>
                                    <Icon className="size-6" aria-hidden="true"/>
                                </span>
                                <h3 className="mb-2 text-base font-semibold text-slate-900">{reason.title}</h3>
                                <p className="text-sm leading-relaxed text-slate-600">{reason.description}</p>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
