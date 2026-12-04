'use client';

import { useRecordStyle } from '../RecordStyleProvider';
import type { ComponentProps, FormEventHandler, ReactNode, Ref } from 'react';
import { twMerge } from 'tailwind-merge';

type AdminListPanelProps = ComponentProps<'section'> & {
  title: string;
  /** Optional control shown beside the title, such as a help toggle. */
  titleAction?: ReactNode;
  description?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  headerContent?: ReactNode;
  headerDivider?: boolean;
  compactHeaderBottom?: boolean;
  appointmentListLayout?: boolean;
  headingLevel?: 'h1' | 'h2';
  headingId?: string;
  headingRef?: Ref<HTMLHeadingElement>;
};

export function AdminListPanel({
  children, title, titleAction, description, icon, actions, headerContent, appointmentListLayout = false, headerDivider = !appointmentListLayout, compactHeaderBottom = appointmentListLayout, headingLevel: Heading = 'h2', headingId, headingRef, className, ...props
}: AdminListPanelProps) {
  const recordStyle = useRecordStyle();
  return <section data-record-panel {...props} className={twMerge(
    'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm [&>footer]:shrink-0',
    appointmentListLayout && 'admin-appointment-list overflow-visible',
    className,
  )}>
    <header data-record-panel-header className={`flex shrink-0 flex-wrap items-center justify-between px-5 sm:px-6 ${headerDivider ? 'border-b border-slate-100' : ''} ${headerContent ? (compactHeaderBottom ? 'gap-3 pt-4 pb-2' : 'gap-3 py-4') : (compactHeaderBottom ? 'gap-4 pt-4 pb-3' : 'gap-4 py-5')}`}>
      <div className="flex min-w-0 items-center gap-3">
        {icon && <div aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
          {icon}
        </div>}
        <div className="min-w-0">
          {titleAction ? (
            <div className="flex min-w-0 items-center gap-2">
              <Heading data-record-page-title id={headingId} ref={headingRef} tabIndex={headingId || headingRef ? -1 : undefined} className={`font-extrabold text-slate-950 ${Heading === 'h1' ? 'mc-panel-title' : 'mc-section-heading'}`}>{title}</Heading>
              {titleAction}
            </div>
          ) : (
            <Heading data-record-page-title id={headingId} ref={headingRef} tabIndex={headingId || headingRef ? -1 : undefined} className={`font-extrabold text-slate-950 ${Heading === 'h1' ? 'mc-panel-title' : 'mc-section-heading'}`}>{title}</Heading>
          )}
          {description && <p className={recordStyle ? "max-w-2xl text-sm leading-5 text-slate-500" : "mt-0.5 max-w-2xl mc-page-description text-slate-600"}>{description}</p>}
        </div>
      </div>
      {actions}
      {headerContent}
    </header>
    {children}
  </section>;
}

export function AdminListToolbar({ children, className, onSubmit, compact = false, disabled = false }: {
  children: ReactNode;
  className?: string;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  compact?: boolean;
  disabled?: boolean;
}) {
  const layout = twMerge('flex shrink-0 flex-wrap items-end gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6', compact && 'items-center gap-2 py-3 [&_input]:hover:border-slate-400', className);
  return onSubmit
    ? <form className={layout} onSubmit={event => { if (disabled) event.preventDefault(); else onSubmit(event); }}><fieldset disabled={disabled} inert={disabled} className="contents">{children}</fieldset></form>
    : <fieldset disabled={disabled} inert={disabled} className={twMerge(layout, 'min-w-0')}>{children}</fieldset>;
}

/** Content spacing for workflow/form pages sharing the list-panel shell. */
export function AdminPanelBody({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={twMerge('min-w-0 space-y-5 p-4 sm:p-5 lg:p-6', className)} />;
}
