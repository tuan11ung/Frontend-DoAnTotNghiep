'use client';

import {useState} from 'react';
import type React from 'react';

/**
 * Dải slide lướt vòng liền mạch: [bản sao slide cuối, ...slide thật, bản sao slide đầu].
 * `position` là vị trí trên dải (slide thật nằm ở 1..count).
 * Đi quá cuối -> trượt sang bản sao slide đầu, trượt xong thì nhảy ngay (không animation) về slide đầu thật.
 * Đi lùi quá đầu thì làm ngược lại.
 */
export function withLoopClones<T>(items: T[]): T[] {
    if (items.length <= 1) {
        return items;
    }
    return [items[items.length - 1]].concat(items, [items[0]]);
}

export function useLoopCarousel(count: number) {
    const [index, setIndex] = useState(1);
    const [animating, setAnimating] = useState(true);

    const canMove = count > 1;
    let position = index;
    if (position < 0 || position > count + 1) {
        // Danh sách có thể ngắn lại sau khi tải lại.
        position = 1;
    }
    if (!canMove) {
        position = 0;
    }
    let current = 0;
    if (count > 0) {
        current = (position - 1 + count) % count;
    }

    /** Đưa vị trí từ bản sao về slide thật tương ứng (dùng khi transitionend không chạy, vd. giảm chuyển động). */
    function realPosition(value: number): number {
        if (value === 0) {
            return count;
        }
        if (value === count + 1) {
            return 1;
        }
        return value;
    }

    const onClone = canMove && (position === 0 || position === count + 1);

    function prefersReducedMotion(): boolean {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function moveBy(step: number) {
        // Đang trượt tới bản sao: chờ trượt xong rồi mới cho bấm tiếp, nếu không dải slide sẽ tua ngược.
        // Khi giảm chuyển động thì không có transitionend, nên cho đi tiếp từ vị trí thật.
        if (onClone && animating && !prefersReducedMotion()) {
            return;
        }
        setAnimating(true);
        setIndex(realPosition(position) + step);
    }

    function goTo(i: number) {
        setAnimating(true);
        setIndex(i + 1);
    }

    function handleSlideEnd(event: React.TransitionEvent<HTMLDivElement>) {
        if (event.target !== event.currentTarget || event.propertyName !== 'transform') {
            return;
        }
        const fixed = realPosition(position);
        if (fixed !== position) {
            setAnimating(false);
            setIndex(fixed);
        }
    }

    let trackClass = 'flex h-full';
    if (animating) {
        trackClass += ' transition-transform duration-500 ease-out motion-reduce:transition-none';
    }

    return {
        position,
        current,
        canMove,
        moveBy,
        goTo,
        handleSlideEnd,
        trackClass,
        trackStyle: {transform: `translateX(-${position * 100}%)`},
    };
}
