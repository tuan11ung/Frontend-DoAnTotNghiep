'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';

type PriceInputProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'inputMode' | 'value' | 'defaultValue' | 'onChange' | 'onFocus' | 'onBlur' | 'min' | 'max'> & {
  value: number | null;
  onValueChange: (value: number | null) => void;
  min?: number;
  max?: number;
};

const vndFormatter = new Intl.NumberFormat('vi-VN');
const formatVnd = (amount: number) => `${vndFormatter.format(amount)}đ`;
const thousandsSuffix = '.000đ';

function parsePrice(text: string) {
  const entry = text.trim();
  const explicitVnd = /[đ₫]$/i.test(entry);
  const digits = explicitVnd ? entry.slice(0, -1).trimEnd() : entry;
  const groupedVnd = /^\d{1,3}(?:\.\d{3})+$/.test(digits);
  if (explicitVnd || groupedVnd) {
    return /^\d+$/.test(digits) || groupedVnd ? Number(digits.replaceAll('.', '')) : null;
  }
  const thousands = /^(\d+)(?:[,.](\d{0,3}))?$/.exec(digits);
  return thousands ? Number(thousands[1] + (thousands[2] ?? '').padEnd(3, '0')) : null;
}

export function PriceInput({ unit = 'thousand-vnd', ...props }: PriceInputProps & { unit?: 'vnd' | 'thousand-vnd' }) {
  return unit === 'vnd' ? <VndPriceInput {...props} /> : <ThousandsPriceInput {...props} />;
}

function VndPriceInput({ value, onValueChange, min = 0, max = Number.MAX_SAFE_INTEGER, onKeyDown, ...props }: PriceInputProps) {
  const input = useRef<HTMLInputElement>(null);
  const displayValue = value === null ? '' : vndFormatter.format(value);
  const validationMessage = value !== null && (value < min || value > max)
    ? `Nhập số tiền từ ${formatVnd(min)} đến ${formatVnd(max)}.` : '';

  useEffect(() => {
    input.current?.setCustomValidity(validationMessage);
  }, [validationMessage]);

  return (
    <input
      {...props}
      ref={input}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={displayValue}
      onKeyDown={event => {
        onKeyDown?.(event);
        const field = event.currentTarget;
        const position = field.selectionStart;
        if (event.defaultPrevented || position === null || position !== field.selectionEnd) return;
        // Skip the separator so Backspace and Delete remove a digit.
        if (event.key === 'Backspace' && displayValue[position - 1] === '.') {
          field.setSelectionRange(position - 1, position - 1);
        }
        if (event.key === 'Delete' && displayValue[position] === '.') {
          field.setSelectionRange(position + 1, position + 1);
        }
      }}
      onChange={event => {
        const field = event.currentTarget;
        const entry = field.value.trim().replace(/\s*[đ₫]$/i, '');
        if (!/^[\d.]*$/.test(entry)) return;

        const digits = entry.replaceAll('.', '');
        const next = digits ? Number(digits) : null;
        if (next !== null && !Number.isSafeInteger(next)) return;

        const cursor = field.selectionStart ?? field.value.length;
        const digitsAfterCursor = field.value.slice(cursor).replace(/\D/g, '').length;
        const formatted = next === null ? '' : vndFormatter.format(next);
        // Count digits from the end so inserted separators do not move the caret.
        let nextCursor = formatted.length;
        for (let remaining = digitsAfterCursor; remaining > 0 && nextCursor > 0;) {
          nextCursor--;
          if (formatted[nextCursor] !== '.') remaining--;
        }
        field.value = formatted;
        field.setSelectionRange(nextCursor, nextCursor);
        onValueChange(next);
      }}
    />
  );
}

function ThousandsPriceInput({ value, onValueChange, min = 0, max = Number.MAX_SAFE_INTEGER, onSelect, onKeyDown, ...props }: PriceInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const cursorAfterEdit = useRef<number | null>(null);
  const hasSuffix = draft !== null && /^\d+$/.test(draft);
  const displayValue = draft === null ? (value === null ? '' : formatVnd(value))
    : hasSuffix ? draft + thousandsSuffix : draft;
  const validationMessage = value !== null && (value < min || value > max)
    ? `Nhập số tiền từ ${formatVnd(min)} đến ${formatVnd(max)}.`
    : draft?.trim() && value === null ? 'Nhập số tiền hợp lệ theo đơn vị nghìn đồng.' : '';

  useEffect(() => {
    input.current?.setCustomValidity(validationMessage);
  }, [validationMessage]);

  useLayoutEffect(() => {
    const cursor = cursorAfterEdit.current;
    cursorAfterEdit.current = null;
    if (cursor !== null && input.current === document.activeElement) {
      input.current?.setSelectionRange(cursor, cursor);
    }
  }, [displayValue]);

  return (
      <input
        {...props}
        ref={input}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={displayValue}
        onFocus={event => event.currentTarget.select()}
        onSelect={event => {
          const field = event.currentTarget;
          const start = field.selectionStart;
          const end = field.selectionEnd;
          if (hasSuffix && start !== null && end !== null && end > draft.length && !(start === 0 && end === displayValue.length)) {
            field.setSelectionRange(Math.min(start, draft.length), Math.min(end, draft.length), field.selectionDirection ?? 'none');
          }
          onSelect?.(event);
        }}
        onKeyDown={event => {
          onKeyDown?.(event);
          const { selectionStart, selectionEnd } = event.currentTarget;
          if (hasSuffix && event.key === 'Delete' && selectionStart === draft.length && selectionEnd === draft.length) {
            event.preventDefault();
          }
        }}
        onChange={event => {
          const field = event.currentTarget;
          const cursor = field.selectionStart ?? field.value.length;
          // Browser edits inside the numeric part leave the generated suffix after the cursor.
          const suffixStart = field.value.length - thousandsSuffix.length;
          const next = hasSuffix && cursor <= suffixStart && field.value.endsWith(thousandsSuffix)
            ? field.value.slice(0, suffixStart) : field.value;
          const parsed = parsePrice(next);
          cursorAfterEdit.current = cursor;
          setDraft(next);
          onValueChange(parsed !== null && Number.isSafeInteger(parsed) ? parsed : null);
        }}
        onBlur={() => {
          setDraft(null);
        }}
      />
  );
}
