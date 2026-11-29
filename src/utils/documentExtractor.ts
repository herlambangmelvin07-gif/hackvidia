import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import Tesseract from 'tesseract.js';
import type { ExtractionProgress } from '../types/legal';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export async function extractTextFromPdf(
  file: File,
  onProgress: (progress: ExtractionProgress) => void,
): Promise<string> {
  onProgress({
    active: true,
    sourceType: 'pdf',
    fileName: file.name,
    percent: 10,
    statusText: 'Membuka struktur dokumen PDF secara lokal...',
  });

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const totalPages = pdf.numPages;

  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let currentY: number | null = null;
    let currentLine = '';

    for (const item of content.items) {
      if ('str' in item) {
        const y = Array.isArray(item.transform) ? item.transform[5] : null;
        if (currentY !== null && y !== null && Math.abs(y - currentY) > 4) {
          if (currentLine.trim()) lines.push(currentLine.trim());
          currentLine = item.str;
        } else {
          currentLine += (currentLine && item.str ? ' ' : '') + item.str;
        }
        currentY = y;
      }
    }
    if (currentLine.trim()) lines.push(currentLine.trim());
    pageTexts.push(lines.join('\n'));

    const percent = Math.min(95, Math.round(15 + (pageNum / totalPages) * 80));
    onProgress({
      active: true,
      sourceType: 'pdf',
      fileName: file.name,
      percent,
      statusText: `Mengekstrak teks halaman ${pageNum} dari ${totalPages}...`,
    });
  }

  const combined = pageTexts.join('\n\n').trim();
  if (!combined) {
    throw new Error(
      'PDF tidak mengandung teks terbaca (kemungkinan hasil scan gambar). Silakan unggah halaman kontrak sebagai foto JPG/PNG agar diproses OCR lokal.',
    );
  }

  onProgress({
    active: false,
    sourceType: 'pdf',
    fileName: file.name,
    percent: 100,
    statusText: 'Ekstraksi PDF selesai.',
  });

  return combined;
}

export async function extractTextFromImage(
  file: File,
  onProgress: (progress: ExtractionProgress) => void,
): Promise<string> {
  onProgress({
    active: true,
    sourceType: 'image',
    fileName: file.name,
    percent: 5,
    statusText: 'Menyiapkan mesin OCR Bahasa Indonesia (Tesseract.js)...',
  });

  const imageUrl = URL.createObjectURL(file);

  try {
    const result = await Tesseract.recognize(imageUrl, 'ind', {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          const pct = Math.min(98, Math.max(20, Math.round((m.progress ?? 0) * 100)));
          onProgress({
            active: true,
            sourceType: 'image',
            fileName: file.name,
            percent: pct,
            statusText: `Membaca teks kontrak dari foto (${pct}%)...`,
          });
        } else if (m.status) {
          onProgress({
            active: true,
            sourceType: 'image',
            fileName: file.name,
            percent: 15,
            statusText: `Menyiapkan model OCR lokal (${m.status})...`,
          });
        }
      },
    });

    const text = result.data.text?.trim() ?? '';
    if (!text) {
      throw new Error(
        'Teks tidak terbaca dari gambar. Pastikan foto kontrak cukup terang, tidak buram, dan teks menghadap tegak.',
      );
    }

    onProgress({
      active: false,
      sourceType: 'image',
      fileName: file.name,
      percent: 100,
      statusText: 'Ekstraksi OCR selesai.',
    });

    return text;
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}
