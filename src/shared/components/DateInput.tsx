'use client';

import { useEffect, useRef, useState } from 'react';
import { Calendar } from 'lucide-react';
import { formatDisplayDate } from '@/src/shared/utils/date-format';

export function dateInputIso(value: string) {
  return /^\d{2}\/\d{2}\/\d{4}$/.test(value) && formatDisplayDate(value) === value
    ? value.split('/').reverse().join('-') : '';
}

interface DateInputProps {
  id: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  max?: string;
  required?: boolean;
  purpose?: 'date' | 'birth-date';
  className: string;
  invalid?: boolean;
  describedBy?: string;
  submitIso?: boolean;
  /** true: lịch bật ra ngay dưới ô, canh trái theo ô (mặc định canh theo nút lịch bên phải). */
  pickerBelowField?: boolean;
}

export function DateInput({ id, name, value, onChange, max, className, invalid, describedBy, submitIso = false, required = true, purpose = 'date', pickerBelowField = false }: DateInputProps) {
  const [showDateInput, setShowDateInput] = useState(false);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const iso = dateInputIso(value);
  const field = purpose === 'birth-date' ? 'ngày sinh' : 'ngày';
  useEffect(() => {
    textInputRef.current?.setCustomValidity(value && !iso ? `Vui lòng nhập ${field} hợp lệ theo định dạng DD/MM/YYYY.` : max && iso > max ? `${field === 'ngày sinh' ? 'Ngày sinh' : 'Ngày'} vượt quá ngày cho phép.` : '');
  }, [value, iso, max, field]);
  function handleDateChange(text: string) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) { onChange(text.split('-').reverse().join('/')); return; }
    const digits = text.replace(/\D/g, '').slice(0, 8);
    onChange([digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/'));
  }
  const openDatePicker = () => {
    const dateInput = dateInputRef.current;
    if (dateInput?.showPicker) {
      try {
        dateInput.showPicker();
        return;
      } catch {
        // Embedded browsers may require using the native date input directly.
      }
    }
    setShowDateInput((visible) => !visible);
  };

  return (
            <div className="relative flex items-center">
              <input
                ref={textInputRef}
                data-record-date-input
                id={id}
                name={submitIso ? undefined : name}
                autoComplete={purpose === 'birth-date' ? 'bday' : 'off'}
                className={className}
                placeholder="DD/MM/YYYY"
                required={required}
                type="text"
                inputMode="numeric"
                aria-invalid={Boolean(invalid)}
                aria-describedby={describedBy}
                value={value}
                onChange={event => handleDateChange(event.target.value)}
              />
              <input
                ref={dateInputRef}
                className={showDateInput ? 'absolute left-0 top-full z-10 mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm' : pickerBelowField ? 'pointer-events-none absolute inset-x-0 top-full h-0 w-full opacity-0' : 'sr-only absolute right-3'}
                type="date"
                max={max}
                value={iso}
                tabIndex={showDateInput ? 0 : -1}
                aria-hidden={!showDateInput}
                aria-label={`Chọn ${field}`}
                onChange={(e) => onChange(e.target.value ? formatDisplayDate(e.target.value) : '')}
              />
              <button
                type="button"
                className="absolute right-1 grid size-9 cursor-pointer place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-primary-pressed"
                aria-label={`${showDateInput ? 'Ẩn' : 'Mở'} lịch chọn ${field}`}
                onClick={openDatePicker}
              >
                <Calendar className="size-5" aria-hidden="true" />
              </button>
              {submitIso && <input type="hidden" name={name} value={iso} />}
            </div>
  );
}
