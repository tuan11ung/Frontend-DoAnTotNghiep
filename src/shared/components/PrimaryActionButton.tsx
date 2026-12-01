import type { ComponentPropsWithoutRef } from 'react';

type PrimaryActionButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'type' | 'className'> & {
  variant?: 'primary' | 'secondary';
  size?: 'default' | 'comfortable';
};

export function PrimaryActionButton({ variant = 'primary', size = 'default', ...props }: PrimaryActionButtonProps) {
  const appearance = variant === 'secondary'
    ? 'border border-blue-200 bg-blue-50 font-semibold text-blue-800 hover:border-blue-300 hover:bg-blue-100'
    : 'bg-blue-700 font-bold text-white shadow-sm hover:bg-blue-800';
  const spacing = size === 'comfortable' ? 'min-h-11 justify-center gap-1.5 px-2.5 text-center sm:px-4' : 'min-h-10 gap-2 px-4';
  return <button {...props} data-mc-action-button type="button" className={`inline-flex shrink-0 cursor-pointer items-center rounded-lg py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50 ${appearance} ${spacing}`} />;
}
