const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
const PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
const MAMMOTH = 'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js';

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('script'));
    document.head.appendChild(s);
  });
}

export const defaultLoaders = {
  async pdf(buf) {
    const pdfjs = await import(PDFJS);
    pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
    const doc = await pdfjs.getDocument({ data: buf }).promise;
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const content = await (await doc.getPage(i)).getTextContent();
      pages.push(content.items.map((it) => it.str).join(' '));
    }
    return pages.join('\n');
  },
  async docx(buf) {
    if (!window.mammoth) await loadScript(MAMMOTH);
    const r = await window.mammoth.extractRawText({ arrayBuffer: buf });
    return r.value;
  },
};

export async function extractText(file, loaders = defaultLoaders) {
  const ext = file.name.toLowerCase().split('.').pop();
  if (ext === 'txt' || ext === 'md') return file.text();
  if (ext === 'pdf') return loaders.pdf(await file.arrayBuffer());
  if (ext === 'docx') return loaders.docx(await file.arrayBuffer());
  throw new Error('unsupported');
}
