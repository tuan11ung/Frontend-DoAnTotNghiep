'use client';

import { useImperativeHandle, useLayoutEffect, useRef, type ComponentProps, type RefObject } from 'react';
import { DropdownResults } from '@/src/shared/components/DropdownOptions';

type ClinicalServicePopoverProps = Omit<ComponentProps<typeof DropdownResults>, 'placement'> & {
  anchorRef: RefObject<HTMLInputElement | null>;
  /** Render in normal flow inside a fixed-height region instead of floating above the page. */
  inline?: boolean;
};

/** CLS-only floating results; the shared dropdown retains its existing behavior. */
export function ClinicalServicePopover({ ref, anchorRef, inline = false, ...props }: ClinicalServicePopoverProps) {
  const surface = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => surface.current!, []);
  useLayoutEffect(() => {
    const menu = surface.current;
    const anchor = anchorRef?.current;
    if (inline || !menu || !anchor) return;
    const position = (event?: Event) => {
      if (event?.target instanceof Node && menu.contains(event.target)) return;
      const rect = anchor.getBoundingClientRect();
      const scale = anchor.offsetWidth ? rect.width / anchor.offsetWidth : 1;
      const viewport = window.visualViewport;
      const left = viewport?.offsetLeft ?? 0;
      const top = viewport?.offsetTop ?? 0;
      const width = viewport?.width ?? window.innerWidth;
      const bottom = top + (viewport?.height ?? window.innerHeight);
      const belowStart = Math.max(top + 8, Math.min(rect.bottom + 4, bottom - 8));
      const aboveEnd = Math.max(top + 8, Math.min(rect.top - 4, bottom - 8));
      const below = Math.max(0, bottom - 8 - belowStart);
      const above = Math.max(0, aboveEnd - top - 8);
      const useAbove = below < 180 * scale && above > below;
      Object.assign(menu.style, {
        position: 'fixed', margin: '0', right: 'auto',
        width: `${Math.min(rect.width, width - 16) / scale}px`,
        left: `${Math.max(left + 8, Math.min(rect.left, left + width - rect.width - 8)) / scale}px`,
        top: useAbove ? 'auto' : `${belowStart / scale}px`,
        bottom: useAbove ? `${(window.innerHeight - aboveEnd) / scale}px` : 'auto',
        maxHeight: `${Math.max(0, Math.min(384 * scale, useAbove ? above : below)) / scale}px`,
      });
    };
    position();
    menu.showPopover();
    const observer = new ResizeObserver(() => position());
    observer.observe(anchor);
    window.addEventListener('scroll', position, true);
    window.addEventListener('resize', position);
    window.visualViewport?.addEventListener('resize', position);
    window.visualViewport?.addEventListener('scroll', position);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', position, true);
      window.removeEventListener('resize', position);
      window.visualViewport?.removeEventListener('resize', position);
      window.visualViewport?.removeEventListener('scroll', position);
      if (menu.matches(':popover-open')) menu.hidePopover();
    };
  }, [anchorRef, inline]);
  if (inline) return <DropdownResults {...props} ref={surface} placement="inline" maxHeight="100%" className="h-full" />;
  return <DropdownResults {...props} ref={surface} popover="manual" placement="overlay" />;
}
