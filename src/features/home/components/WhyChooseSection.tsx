import type {LucideIcon} from 'lucide-react';
import {CalendarClock, FileText, MessageSquareText, Users} from 'lucide-react';
import {useRevealOnScroll} from '@/src/shared/hooks/useRevealOnScroll';
import {BODY_SMALL, ITEM_TITLE, SECTION_LEAD, SECTION_TITLE} from '@/src/shared/styles/public-typography';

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
        tone: 'bg-tint text-primary',
        title: 'Đặt khám online',
        description: 'Chọn bệnh viện, chuyên khoa và giờ khám còn trống.',
    },
    {
        icon: MessageSquareText,
        tone: 'bg-emerald-50 text-emerald-700',
        title: 'Hỏi chatbot',
        description: 'Mô tả triệu chứng để được gợi ý chuyên khoa.',
    },
    {
        icon: FileText,
        tone: 'bg-amber-50 text-amber-700',
        title: 'Lịch sử và kết quả khám',
        description: 'Theo dõi chỉ định, xem kết quả trực tuyến và lưu lại lịch sử khám.',
    },
    {
        icon: Users,
        tone: 'bg-slate-100 text-ink-muted',
        title: 'Hồ sơ gia đình',
        description: 'Đặt khám và theo dõi cho người thân trong một tài khoản.',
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
        <section id="why-medconnect" aria-labelledby="why-medconnect-title" className="scroll-mt-24 bg-tint pt-14 pb-14 sm:pt-20 sm:pb-20">
            <div ref={ref} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className={`mx-auto mb-10 max-w-2xl text-center sm:mb-14 ${revealClass(armed, shown, 'translate-y-6', 'translate-y-0')}`}>
                    <h2 id="why-medconnect-title"
                        className={SECTION_TITLE}>
                        Vì sao nên chọn MedConnect?
                    </h2>
                    <p className={`mt-4 ${SECTION_LEAD}`}>
                        Đặt khám, hỏi chuyên khoa và chăm sóc sức khỏe cả nhà ở một nơi.
                    </p>
                </div>

                <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {REASONS.map((reason, index) => {
                        const Icon = reason.icon;
                        const cardDelay = HEADING_LEAD_MS + index * CARD_STEP_MS;
                        return (
                            <li key={reason.title}
                                style={{transitionDelay: `${cardDelay}ms`}}
                                className={`rounded-2xl border border-tint-border bg-white p-6 ${revealClass(armed, shown, 'translate-y-6', 'translate-y-0')}`}>
                                <span style={{transitionDelay: `${cardDelay + ICON_LAG_MS}ms`}}
                                      className={`mb-5 grid size-12 place-items-center rounded-xl ${reason.tone} ${revealClass(armed, shown, 'scale-85', 'scale-100')}`}>
                                    <Icon className="size-6" aria-hidden="true"/>
                                </span>
                                <h3 className={`mb-2 ${ITEM_TITLE}`}>{reason.title}</h3>
                                <p className={BODY_SMALL}>{reason.description}</p>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
