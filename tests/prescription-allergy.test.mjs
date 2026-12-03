import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

// Use the project's TypeScript compiler and Node test runner; no new dependencies.
function load(request = async () => { throw new Error('Unexpected API call'); }) {
  const source = readFileSync(new URL('../src/features/doctor-consultation/prescription-allergy.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const exports = {};
  runInNewContext(outputText, { exports, require: name => {
    assert.equal(name, '@/src/shared/lib/clinical-api');
    return { clinicalRequest: request };
  } });
  return exports;
}

const medicine = { id: 12, medicineName: 'Thuốc A', total: 10, ingredients: [
  { ingredientId: 1, ingredientName: 'Hoạt chất A' },
  { ingredientId: 2, ingredientName: 'Hoạt chất B' },
] };
const allergy = { id: 3, name: 'Hoạt chất B', type: 'DRUG', verified: false };
const { checkMedicineAllergy: check } = load();

test('blocks a combination medicine by linked ingredient ID even when unverified', () => {
  const reasons = check(medicine, [{ ...allergy, name: 'Tên khác', ingredientId: 2 }]);
  assert.equal(reasons.length, 1);
  assert.match(reasons[0], /Hoạt chất B/);
});

test('matches exact medicine and ingredient names with Unicode, case and whitespace normalization', () => {
  for (const name of [' THUỐC   A ', ' Hoạt chất B '.normalize('NFD')]) {
    assert.equal(check(medicine, [{ ...allergy, name }]).length, 1);
  }
});

test('does not infer partial names, drug classes, or rules from notes', () => {
  assert.equal(check(medicine, [{ ...allergy, name: 'Hoạt chất', note: 'Dị ứng Hoạt chất A' }]).length, 0);
  assert.equal(check(medicine, [{ ...allergy, note: 'Đã dùng Thuốc A không có phản ứng' }]).length, 1);
  assert.equal(check(medicine, [{ ...allergy, type: 'FOOD' }, { ...allergy, type: 'OTHER' }]).length, 0);
});

test('linked records use IDs rather than a coincidentally equal display name', () => {
  assert.equal(check(medicine, [{ ...allergy, ingredientId: 99 }]).length, 0);
});

test('missing or incomplete ingredients remain blocked, including with no declared allergies', () => {
  for (const value of [null, undefined, { ...medicine, ingredients: null }, { ...medicine, ingredients: [] },
    { ...medicine, ingredients: [{ ingredientId: 0, ingredientName: 'A' }] },
    { ...medicine, ingredients: [{ ingredientId: 1, ingredientName: '' }] },
    { ...medicine, ingredients: [null] }, { ...medicine, ingredients: {} }]) {
    assert.ok(check(value, []).length > 0);
  }
});

test('malformed ingredient entries do not crash name-based matching', () => {
  assert.ok(check({ ...medicine, ingredients: [null, { ingredientId: 1, ingredientName: 42 }] }, [allergy]).length > 0);
});

test('recomputes when an allergy is added without mutating the medicine', () => {
  assert.equal(check(medicine, []).length, 0);
  assert.equal(check(medicine, [allergy]).length, 1);
  assert.equal(check(medicine, []).length, 0);
});

test('resolves the exact hospital medicine ID across cursor pages', async () => {
  const calls = [];
  const { resolvePrescriptionMedicine } = load(async (path, body, signal) => {
    calls.push(body);
    assert.equal(path, 'hospital-medicines/search-cursor');
    assert.equal(signal, 'signal');
    return body.afterId == null
      ? { content: [{ ...medicine, id: 11 }], hasMore: true, nextCursor: 11 }
      : { content: [medicine], hasMore: false };
  });
  assert.equal((await resolvePrescriptionMedicine({ hospitalMedicineId: 12, medicineName: 'Thuốc A' }, 'signal')).id, 12);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].afterId, 11);
});

test('legacy display names fall back to catalogue search without guessing an ID', async () => {
  const calls = [];
  const { resolvePrescriptionMedicine } = load(async (_, body) => {
    calls.push(body.keyword);
    return { content: body.keyword ? [] : [medicine], hasMore: false };
  });
  assert.equal((await resolvePrescriptionMedicine({ hospitalMedicineId: 12, medicineName: 'Thuốc A 500mg' })).id, 12);
  assert.deepEqual(calls, ['Thuốc A 500mg', '']);
});

test('rejects missing medicines, failed requests, malformed pages and nonadvancing cursors', async () => {
  for (const request of [
    async () => ({ content: [{ ...medicine, id: 99 }], hasMore: false }),
    async () => { throw new Error('Offline'); },
    async () => ({ content: null, hasMore: false }),
    async () => ({ content: [], hasMore: true, nextCursor: 0 }),
    async () => ({ content: [], hasMore: true, nextCursor: 1 }),
  ]) {
    await assert.rejects(load(request).resolvePrescriptionMedicine({ hospitalMedicineId: 12, medicineName: 'Thuốc A' }));
  }
});
