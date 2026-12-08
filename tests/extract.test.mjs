import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractText } from '../js/extract.js';

const fals = {
  pdf: async (buf) => `pdf:${buf.byteLength}`,
  docx: async (buf) => `docx:${buf.byteLength}`,
};

test('citește .txt direct', async () => {
  const f = new File(['Kotlin and Compose'], 'anunt.txt', { type: 'text/plain' });
  assert.equal(await extractText(f, fals), 'Kotlin and Compose');
});

test('citește .md direct', async () => {
  assert.equal(await extractText(new File(['# Job'], 'job.MD'), fals), '# Job');
});

test('trimite PDF-ul la încărcătorul pdf', async () => {
  assert.equal(await extractText(new File([new Uint8Array(3)], 'a.pdf'), fals), 'pdf:3');
});

test('trimite .docx la încărcătorul docx', async () => {
  assert.equal(await extractText(new File([new Uint8Array(5)], 'a.docx'), fals), 'docx:5');
});

test('respinge alte tipuri', async () => {
  await assert.rejects(extractText(new File(['x'], 'a.png'), fals), /unsupported/);
});
