'use client';

import {type ReactNode, useEffect, useRef, useState} from 'react';
import {twMerge} from 'tailwind-merge';
import { useRecordStyle } from './RecordStyleProvider';
import styles from './Modal.module.css';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    onAfterClose?: () => void;
    children: ReactNode;
    'aria-label': string;
    'aria-describedby'?: string;
    size?: 'sm' | 'md' | 'lg' | '2xl' | '3xl';
    panelClassName?: string;
    closeOnBackdrop?: boolean;
    closeOnEscape?: boolean;
    dismissible?: boolean;
}

const widths = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
};

let scrollLocks = 0;
let previousOverflow = '';

/** Native modal semantics provide focus containment and restore focus on close. */
export function Modal({
                          open, onClose, onAfterClose, children, 'aria-label': label, 'aria-describedby': descriptionId, size = '2xl',
                          panelClassName, closeOnBackdrop = false, closeOnEscape = true, dismissible = true,
                      }: ModalProps) {
    const recordStyle = useRecordStyle();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const afterCloseRef = useRef(onAfterClose);
    const [present, setPresent] = useState(open);

    useEffect(() => { afterCloseRef.current = onAfterClose; }, [onAfterClose]);

    // Mount before opening, but keep the dialog mounted until its exit finishes.
    if (open && !present) setPresent(true);

    useEffect(() => {
        if (!present) return;
        const dialog = dialogRef.current;
        if (!dialog) return;

        dialog.showModal();
        if (scrollLocks++ === 0) {
            previousOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
        }
        return () => {
            dialog.close();
            if (--scrollLocks === 0) document.body.style.overflow = previousOverflow;
        };
    }, [present]);

    useEffect(() => {
        if (open || !present) return;
        const dialog = dialogRef.current;
        if (!dialog) return;

        const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 0
            : Number.parseFloat(getComputedStyle(dialog.firstElementChild!).animationDuration) * 1000;
        const timeout = window.setTimeout(() => {
            dialog.close();
            setPresent(false);
            afterCloseRef.current?.();
        }, duration);
        return () => window.clearTimeout(timeout);
    }, [open, present]);

    if (!present) return null;

    return (
        <dialog
            ref={dialogRef}
            aria-label={label}
            aria-describedby={descriptionId}
            aria-modal="true"
            data-state={open ? 'open' : 'closing'}
            className={twMerge('fixed inset-0 m-0 h-full max-h-none w-full max-w-none border-0 bg-transparent p-4 text-inherit outline-none open:flex open:items-center open:justify-center backdrop:bg-black/60', styles.dialog)}
            onCancel={(event) => {
                event.preventDefault();
                if (open && dismissible && closeOnEscape) onClose();
            }}
            onKeyDown={(event) => {
                if (event.key !== 'Tab' || event.defaultPrevented) return;
                const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
                    'button, input, select, textarea, a[href], [tabindex]',
                )).filter(control => control.tabIndex >= 0 && !control.matches(':disabled') && control.getClientRects().length > 0);
                const first = controls[0];
                const last = controls.at(-1);
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last?.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first?.focus();
                }
            }}
            onClick={(event) => {
                if (open && event.target === event.currentTarget && dismissible && closeOnBackdrop) onClose();
            }}
        >
            <div
                className={twMerge('flex max-h-[85vh] w-full flex-col overflow-hidden rounded-lg bg-white shadow-2xl', widths[size], panelClassName, recordStyle && 'record-ui record-modal', styles.panel)}>
                {children}
            </div>
        </dialog>
    );
}
