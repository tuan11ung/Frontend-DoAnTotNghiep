import type { KeyboardEvent } from 'react';

/** Apply only to clinical text areas; completion remains an explicit button action. */
export function handleClinicalTextKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
  if (event.key !== 'Enter' || event.defaultPrevented || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  const field = event.currentTarget;
  if (field.disabled || field.readOnly || event.repeat) return;
  if (event.altKey) {
    const nextLength = field.value.length - (field.selectionEnd - field.selectionStart) + 1;
    if (field.maxLength >= 0 && nextLength > field.maxLength) return;
    field.setRangeText('\n', field.selectionStart, field.selectionEnd, 'end');
    // setRangeText preserves the caret; notify React so controlled state/drafts update too.
    field.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  const save = field.form?.querySelector<HTMLButtonElement>('button[type="submit"][data-clinical-save]');
  if (save && !save.matches(':disabled')) save.click();
}
