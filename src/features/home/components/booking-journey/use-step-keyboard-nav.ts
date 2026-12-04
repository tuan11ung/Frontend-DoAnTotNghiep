import { type KeyboardEvent, useRef } from 'react';

/**
 * Điều hướng bằng bàn phím cho một nhóm nút bước:
 * mũi tên đi tới/lui (xoay vòng), Home về đầu, End về cuối.
 * Mỗi nhóm nút tự giữ `refs` của mình để chuyển focus đúng nút.
 */
export function useStepKeyboardNav(count: number, onSelect: (index: number) => void) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function goTo(index: number) {
    onSelect(index);
    refs.current[index]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        event.preventDefault();
        goTo((index + 1) % count);
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        event.preventDefault();
        goTo((index - 1 + count) % count);
        break;
      case 'Home':
        event.preventDefault();
        goTo(0);
        break;
      case 'End':
        event.preventDefault();
        goTo(count - 1);
        break;
    }
  }

  return { refs, onKeyDown };
}
