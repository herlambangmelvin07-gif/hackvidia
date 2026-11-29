import type { ExtractedEntities } from '../types/legal';

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `Rp ${safe.toLocaleString('id-ID')}`;
}

function parseIndonesianNumber(numStr: string): number {
  const cleaned = numStr
    .trim()
    .replace(/,-$/, '')
    .replace(/\.(?=\d{3}(\D|$))/g, '')
    .replace(/,/g, '.');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function extractEntities(text: string): ExtractedEntities {
  const nominals: ExtractedEntities['nominals'] = [];
  const multipliers: ExtractedEntities['multipliers'] = [];
  const percentages: ExtractedEntities['percentages'] = [];
  const durations: ExtractedEntities['durations'] = [];

  // 1. Match Rp / IDR amounts: Rp 15.000.000,- or Rp5.000.000 or Rp 2,5 juta
  const rpRegex =
    /(?:Rp\.?|IDR)\s*([\d.,]+)(?:\s*(juta|jt|ribu|rb|miliar))?(?:,-)?/gi;
  for (const match of text.matchAll(rpRegex)) {
    const raw = match[0].trim();
    let val = parseIndonesianNumber(match[1]);
    const unit = match[2]?.toLowerCase();
    if (unit === 'juta' || unit === 'jt') val *= 1_000_000;
    else if (unit === 'ribu' || unit === 'rb') val *= 1_000;
    else if (unit === 'miliar') val *= 1_000_000_000;

    if (val > 0) {
      nominals.push({ raw, value: Math.round(val) });
    }
  }

  // Also catch standalone "15 juta rupiah" without Rp prefix
  const wordMoneyRegex = /\b(\d+(?:[.,]\d+)?)\s*(juta|miliar)\s*(?:rupiah)?/gi;
  for (const match of text.matchAll(wordMoneyRegex)) {
    const raw = match[0].trim();
    const baseNum = parseIndonesianNumber(match[1]);
    const mult = match[2].toLowerCase() === 'miliar' ? 1_000_000_000 : 1_000_000;
    const val = Math.round(baseNum * mult);
    const alreadyExists = nominals.some((n) => n.value === val);
    if (val > 0 && !alreadyExists) {
      nominals.push({ raw, value: val });
    }
  }

  // 2. Match multipliers: "3x gaji", "3 kali gaji", "2x sewa"
  const multRegex =
    /\b(\d+(?:[.,]\d+)?)\s*(?:x|kali)\s*(gaji(?:\s*bulanan)?|upah|sewa(?:\s*bulanan)?|pokok(?:\s*pinjaman)?)\b/gi;
  for (const match of text.matchAll(multRegex)) {
    const factor = parseIndonesianNumber(match[1]);
    if (factor > 0) {
      multipliers.push({
        raw: match[0].trim(),
        factor,
        unit: match[2].trim().toLowerCase(),
      });
    }
  }

  // 3. Match percentages: "50%", "2,5 persen", "2% per hari"
  const pctRegex =
    /\b(\d+(?:[.,]\d+)?)\s*(?:%|persen)(?:\s*(per\s+hari|per\s+bulan|per\s+tahun|\/hari|\/bulan))?/gi;
  for (const match of text.matchAll(pctRegex)) {
    const value = parseIndonesianNumber(match[1]);
    if (value > 0) {
      percentages.push({
        raw: match[0].trim(),
        value,
        perPeriod: match[2]?.trim().toLowerCase(),
      });
    }
  }

  // 4. Match durations: "3 bulan", "24 jam", "30 hari", "2 tahun"
  const durRegex = /\b(\d+)\s*(?:\([^)]*\)\s*)?(jam|hari|bulan|tahun)\b/gi;
  for (const match of text.matchAll(durRegex)) {
    const value = Number.parseInt(match[1], 10);
    const unit = match[2].toLowerCase() as 'jam' | 'hari' | 'bulan' | 'tahun';
    if (value > 0) {
      durations.push({ raw: match[0].trim(), value, unit });
    }
  }

  return { nominals, multipliers, percentages, durations };
}

export function fillTemplate(
  template: string,
  params: {
    pasalKontrak: string;
    dasarHukum: string;
    entities: ExtractedEntities;
    kerugianAmount: number;
  },
): string {
  const nominalDisplay =
    params.entities.nominals[0]?.raw ??
    (params.entities.multipliers[0]?.raw
      ? `${params.entities.multipliers[0].raw} (${formatRupiah(params.kerugianAmount)})`
      : formatRupiah(params.kerugianAmount));

  const persentaseDisplay =
    params.entities.percentages[0]?.raw ?? 'persentase signifikan';

  const kelipatanDisplay =
    params.entities.multipliers[0]?.raw ??
    (params.entities.nominals[0]?.raw ?? formatRupiah(params.kerugianAmount));

  return template
    .replace(/\{\{pasal_kontrak\}\}/g, params.pasalKontrak)
    .replace(/\{\{dasar_hukum\}\}/g, params.dasarHukum)
    .replace(/\{\{nominal\}\}/g, nominalDisplay)
    .replace(/\{\{kerugian\}\}/g, formatRupiah(params.kerugianAmount))
    .replace(/\{\{persentase\}\}/g, persentaseDisplay)
    .replace(/\{\{kelipatan\}\}/g, kelipatanDisplay);
}
