'use client';

import {useEffect, useRef, useState} from 'react';

/**
 * Báo cho component biết khi nào phần tử cuộn vào màn hình (chỉ báo một lần).
 *
 * - armed: đã sẵn sàng chạy hiệu ứng (false khi SSR, khi người dùng bật "giảm chuyển động"
 *   hoặc trình duyệt không có IntersectionObserver -> nội dung luôn hiển thị bình thường).
 * - shown: phần tử đã vào màn hình, có thể chạy hiệu ứng hiện lên.
 */
export function useRevealOnScroll<T extends Element>(threshold: number) {
    const ref = useRef<T | null>(null);
    const [armed, setArmed] = useState(false);
    const [shown, setShown] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (node === null) {
            return;
        }
        if (typeof IntersectionObserver === 'undefined') {
            return;
        }
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        setArmed(true);
        const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    setShown(true);
                    observer.disconnect();
                }
            }
        }, {threshold});
        observer.observe(node);

        return () => observer.disconnect();
    }, [threshold]);

    return {ref, armed, shown};
}
