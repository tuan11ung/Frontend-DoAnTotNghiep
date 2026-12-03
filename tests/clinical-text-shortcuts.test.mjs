import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const source = readFileSync(new URL('../src/features/doctor-consultation/clinical-text-shortcuts.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const exports = {};
runInNewContext(outputText, { exports, Event });
const handle = exports.handleClinicalTextKeyDown;

function setup({ value = 'Ghi chú', start = value.length, end = start, maxLength = 500, disabledSave = false, hasSave = true, ...overrides } = {}) {
  let clicks = 0, notifications = 0;
  const save = { click: () => clicks++, matches: () => disabledSave };
  const field = {
    value, selectionStart: start, selectionEnd: end, maxLength, disabled: false, readOnly: false,
    form: { querySelector: selector => { assert.match(selector, /data-clinical-save/); return hasSave ? save : null; } },
    setRangeText(text, from, to) { this.value = this.value.slice(0, from) + text + this.value.slice(to); this.selectionStart = this.selectionEnd = from + text.length; },
    dispatchEvent(event) { assert.equal(event.type, 'input'); assert.equal(event.bubbles, true); notifications++; },
  };
  const event = { key: 'Enter', defaultPrevented: false, nativeEvent: {}, currentTarget: field,
    preventDefault() { this.defaultPrevented = true; }, ...overrides };
  return { event, field, clicks: () => clicks, notifications: () => notifications };
}

test('Enter clicks the explicit save action once without inserting a newline', () => {
  const state = setup(); handle(state.event);
  assert.equal(state.clicks(), 1); assert.equal(state.field.value, 'Ghi chú'); assert.equal(state.event.defaultPrevented, true);
});
test('Enter never triggers encounter completion when the form has no save action', () => {
  const state = setup({ hasSave: false }); handle(state.event);
  assert.equal(state.clicks(), 0); assert.equal(state.event.defaultPrevented, true);
});
test('Alt+Enter replaces the selection and notifies controlled input state', () => {
  const state = setup({ value: 'abc def', start: 3, end: 4, altKey: true }); handle(state.event);
  assert.equal(state.field.value, 'abc\ndef'); assert.equal(state.field.selectionStart, 4);
  assert.equal(state.notifications(), 1); assert.equal(state.clicks(), 0);
});
test('Alt+Enter respects max length including selected text replacement', () => {
  const full = setup({ value: 'abcd', maxLength: 4, altKey: true }); handle(full.event);
  assert.equal(full.field.value, 'abcd'); assert.equal(full.notifications(), 0);
  const selection = setup({ value: 'abcd', start: 1, end: 3, maxLength: 4, altKey: true }); handle(selection.event);
  assert.equal(selection.field.value, 'a\nd');
});
test('disabled save and held Enter do not submit', () => {
  for (const options of [{ disabledSave: true }, { repeat: true }]) {
    const state = setup(options); handle(state.event); assert.equal(state.clicks(), 0);
  }
});
test('IME confirmation and already handled keys retain their behavior', () => {
  for (const options of [{ nativeEvent: { isComposing: true } }, { nativeEvent: { keyCode: 229 } }, { defaultPrevented: true }, { key: 'Escape' }, { ctrlKey: true }]) {
    const state = setup(options); handle(state.event); assert.equal(state.clicks(), 0); assert.equal(state.notifications(), 0);
  }
});
