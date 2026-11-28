import type { ComponentProps, FormEventHandler, ReactNode, Ref } from 'react';
import { twMerge } from 'tailwind-merge';

type AdminListPanelProps = ComponentProps<'section'> & {
  title: string;
  description?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  headingLevel?: 'h1' | 'h2';
  headingId?: string;
  headingRef?: Ref<HTMLHeadingElement>;
};

export function AdminListPanel({
  children, title, description, icon, actions, headingLevel: Heading = 'h2', headingId, headingRef, className, ...props
}: AdminListPanelProps) {
  return <section {...props} className={twMerge(
    'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm [&>footer]:shrink-0',
    className,
  )}>
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        {icon && <div aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
          {icon}
        </div>}
        <div className="min-w-0">
          <Heading id={headingId} ref={headingRef} tabIndex={headingId || headingRef ? -1 : undefined} className="text-lg font-extrabold text-slate-950">{title}</Heading>
          {description && <p className="max-w-2xl text-sm leading-5 text-slate-500">{description}</p>}
        </div>
      </div>
      {actions}
    </header>
    {children}
  </section>;
}

export function AdminListToolbar({ children, className, onSubmit }: {
  children: ReactNode;
  className?: string;
  onSubmit?: FormEventHandler<HTMLFormElement>;
}) {
  const layout = twMerge('flex shrink-0 flex-wrap items-end gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6', className);
  return onSubmit
    ? <form className={layout} onSubmit={onSubmit}>{children}</form>
    : <div className={layout}>{children}</div>;
}
