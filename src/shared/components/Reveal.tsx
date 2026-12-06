'use client';

import type {CSSProperties, ReactNode} from 'react';
import {useRevealOnScroll} from '@/src/shared/hooks/useRevealOnScroll';

type RevealVariant = 'up' | 'settle';

interface RevealProps {
    children: ReactNode;
    /** Trễ trước khi hiện (ms), dùng để các phần tử hiện lần lượt. */
    delay?: number;
    /** up: trượt lên 24px. settle: phóng nhẹ từ 1.03 về 1 (dành cho ảnh lớn). */
    variant?: RevealVariant;
    className?: string;
}

const BASE = 'transition duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]';

function stateClass(variant: RevealVariant, shown: boolean): string {
    if (variant === 'settle') {
        if (shown) {
            return 'opacity-100 scale-100';
        }
        return 'opacity-0 scale-[1.03]';
    }
    if (shown) {
        return 'opacity-100 translate-y-0';
    }
    return 'opacity-0 translate-y-6';
}

/**
 * Hiện phần tử một lần khi cuộn tới. Người dùng bật "giảm chuyển động", SSR hoặc
 * trình duyệt cũ thì nội dung hiển thị bình thường, không bị ẩn.
 */
export function Reveal({children, delay = 0, variant = 'up', className = ''}: RevealProps) {
    const {ref, armed, shown} = useRevealOnScroll<HTMLDivElement>(0.15);

    if (!armed) {
        return <div ref={ref} className={className}>{children}</div>;
    }

    const style: CSSProperties = {transitionDelay: `${delay}ms`};
    return (
        <div ref={ref} style={style} className={`${BASE} ${stateClass(variant, shown)} ${className}`}>
            {children}
        </div>
    );
}
