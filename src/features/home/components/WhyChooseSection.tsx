'use client';

import Link from 'next/link';
import type {LucideIcon} from 'lucide-react';
import {BadgeCheck, CalendarClock, MessageSquareText, ReceiptText} from 'lucide-react';
import {OPEN_MEDICAL_CHAT_EVENT} from '@/src/features/medical-chat/MedicalChatWidget';
import {useRevealOnScroll} from '@/src/shared/hooks/useRevealOnScroll';

type Reason = {
    icon: LucideIcon;
    title: string;
    description: string;
    /** Nhãn của lối vào ở cuối thẻ. */
    actionLabel: string;
    /** Có href thì là liên kết; không có thì mở chatbot. */
    href?: string;
};

const CHAT_PROMPT = 'Tôi nên khám chuyên khoa nào?';

/** Tất cả icon dùng chung một màu để không gây nhiễu; chỉ nêu những gì ứng dụng đang làm được. */
const ICON_TONE = 'bg-brand-50 text-brand-700';

const REASONS: Reason[] = [
    {
        icon: CalendarClock,
        title: 'Đặt theo giờ còn chỗ',
        description: 'Chọn bệnh viện, chuyên khoa và giờ khám còn trống, nhận phiếu khám trước khi đến.',
        actionLabel: 'Đặt lịch khám',
        href: '/booking',
    },
    {
        icon: BadgeCheck,
        title: 'Bệnh viện chính thức',
        description: 'Xem tuyến, địa chỉ và giờ làm việc của từng bệnh viện trước khi chọn nơi khám.',
        actionLabel: 'Xem bệnh viện',
        href: '/search?type=hospital',
    },
    {
        icon: ReceiptText,
        title: 'Đặt khám có BHYT',
        description: 'Nhập thông tin thẻ BHYT ngay khi đặt lịch.',
        actionLabel: 'Đặt khám BHYT',
        href: '/booking',
    },
    {
        icon: MessageSquareText,
        title: 'Gợi ý chuyên khoa',
        description: 'Mô tả triệu chứng để biết nên khám chuyên khoa nào.',
        actionLabel: 'Hỏi trợ lý y tế',
    },
];

const ACTION_CLASS =
    'mt-auto pt-5 text-sm font-semibold text-brand-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700';

function openMedicalChat() {
    window.dispatchEvent(new CustomEvent(OPEN_MEDICAL_CHAT_EVENT, {detail: {prompt: CHAT_PROMPT}}));
}

/** Liên kết nếu thẻ có href, ngược lại là nút mở chatbot. */
function ReasonAction({reason}: {reason: Reason}) {
    if (reason.href) {
        return <Link href={reason.href} className={ACTION_CLASS}>{reason.actionLabel}</Link>;
    }
    return (
        <button type="button" onClick={openMedicalChat} className={`${ACTION_CLASS} self-start`}>
            {reason.actionLabel}
        </button>
    );
}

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
                        Chủ động thời gian, chọn đúng chuyên khoa và biết rõ nơi mình sẽ đến khám.
                    </p>
                </div>

                <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {REASONS.map((reason, index) => {
                        const Icon = reason.icon;
                        const cardDelay = HEADING_LEAD_MS + index * CARD_STEP_MS;
                        return (
                            <li key={reason.title}
                                style={{transitionDelay: `${cardDelay}ms`}}
                                className={`flex flex-col rounded-2xl border border-slate-200 bg-white p-6 ${revealClass(armed, shown, 'translate-y-6', 'translate-y-0')}`}>
                                <span style={{transitionDelay: `${cardDelay + ICON_LAG_MS}ms`}}
                                      className={`mb-5 grid size-12 place-items-center rounded-xl ${ICON_TONE} ${revealClass(armed, shown, 'scale-85', 'scale-100')}`}>
                                    <Icon className="size-6" aria-hidden="true"/>
                                </span>
                                <h3 className="mb-2 text-base font-semibold text-slate-900">{reason.title}</h3>
                                <p className="text-sm leading-relaxed text-slate-600">{reason.description}</p>
                                <ReasonAction reason={reason}/>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
