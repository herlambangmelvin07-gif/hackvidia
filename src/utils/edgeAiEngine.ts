import { env, pipeline } from '@xenova/transformers';
import { legalRules } from '../data/legalRules';
import type {
  AnalyzedClause,
  AuditReport,
  ContractCategory,
  EngineMode,
  LegalRule,
  NeuralModelState,
  ParsedClause,
} from '../types/legal';
import { extractEntities, fillTemplate } from './entityExtractor';

// Configure transformers.js strictly for browser cache/remote hub without Node fs
env.allowLocalModels = false;
env.useBrowserCache = true;

type FeatureExtractor = (
  text: string,
  options?: { pooling?: string; normalize?: boolean },
) => Promise<{ data: Float32Array | number[] }>;

let extractorInstance: FeatureExtractor | null = null;
let extractorPromise: Promise<FeatureExtractor | null> | null = null;
let neuralState: NeuralModelState = 'idle';
const ruleEmbeddingCache = new Map<string, number[]>();

const STATE_LISTENERS = new Set<(state: NeuralModelState) => void>();

function notifyNeuralState(next: NeuralModelState) {
  neuralState = next;
  STATE_LISTENERS.forEach((cb) => cb(next));
}

export function subscribeNeuralState(cb: (state: NeuralModelState) => void): () => void {
  STATE_LISTENERS.add(cb);
  cb(neuralState);
  return () => {
    STATE_LISTENERS.delete(cb);
  };
}

export function getNeuralState(): NeuralModelState {
  return neuralState;
}

export async function preloadNeuralModel(): Promise<boolean> {
  if (extractorInstance) {
    notifyNeuralState('ready');
    return true;
  }
  if (extractorPromise) {
    const res = await extractorPromise;
    return res !== null;
  }

  notifyNeuralState('loading');

  extractorPromise = (async () => {
    try {
      const pipe = (await pipeline(
        'feature-extraction',
        'Xenova/multilingual-e5-small',
        { quantized: true },
      )) as unknown as FeatureExtractor;

      extractorInstance = pipe;

      // Pre-encode all legal rule passage embeddings in browser memory
      for (const rule of legalRules) {
        const passage = `passage: ${rule.judul_risiko}. ${rule.pola_klausul_jebakan}`;
        const out = await pipe(passage, { pooling: 'mean', normalize: true });
        ruleEmbeddingCache.set(rule.id, Array.from(out.data));
      }

      notifyNeuralState('ready');
      return pipe;
    } catch {
      extractorInstance = null;
      notifyNeuralState('fallback');
      return null;
    }
  })();

  const result = await extractorPromise;
  return result !== null;
}

function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// ======================================================
// LOCAL TF-IDF + N-GRAM SEMANTIC KEYWORD MATCHER FALLBACK
// ======================================================
const ID_STOPWORDS = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'pada', 'dengan', 'atau', 'dalam',
  'atas', 'oleh', 'sebagai', 'adalah', 'ini', 'itu', 'tersebut', 'jika', 'apabila',
  'bila', 'maka', 'akan', 'dapat', 'wajib', 'harus', 'telah', 'sudah', 'belum',
  'tidak', 'bukan', 'juga', 'serta', 'maupun', 'antara', 'secara', 'sesuai',
  'ketentuan', 'peraturan', 'perjanjian', 'pasal', 'ayat', 'pihak', 'pertama',
  'kedua', 'para', 'masing', 'setiap', 'semua', 'seluruh', 'satu', 'dua', 'tiga',
  'hari', 'bulan', 'tahun', 'rupiah', 'per', 'hal', 'lain', 'lainnya', 'agar',
]);

function normalizeToken(token: string): string {
  return token
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/(nya|kan|lah|pun)$/g, '');
}

function tokenizeNgrams(text: string): string[] {
  const rawWords = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map(normalizeToken)
    .filter((w) => w.length >= 2 && !ID_STOPWORDS.has(w));

  const tokens = [...rawWords];
  for (let i = 0; i < rawWords.length - 1; i++) {
    tokens.push(`${rawWords[i]}_${rawWords[i + 1]}`);
  }
  return tokens;
}

// Precompute IDF weights across the 18 curated legal rules
const RULE_DOC_TOKENS = legalRules.map((rule) => {
  const combined = `${rule.judul_risiko} ${rule.pola_klausul_jebakan} ${rule.kata_kunci_kritis.join(' ')}`;
  return tokenizeNgrams(combined);
});

const IDF_MAP = (() => {
  const docFreq = new Map<string, number>();
  for (const tokens of RULE_DOC_TOKENS) {
    const uniq = new Set(tokens);
    uniq.forEach((t) => {
      docFreq.set(t, (docFreq.get(t) ?? 0) + 1);
    });
  }
  const N = legalRules.length;
  const idf = new Map<string, number>();
  docFreq.forEach((df, term) => {
    idf.set(term, Math.log((N + 1) / (df + 1)) + 1);
  });
  return idf;
})();

function toTfIdfVector(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const t of tokens) {
    tf.set(t, (tf.get(t) ?? 0) + 1);
  }
  const vec = new Map<string, number>();
  const total = Math.max(1, tokens.length);
  tf.forEach((count, term) => {
    const idf = IDF_MAP.get(term) ?? 1.5;
    vec.set(term, (count / total) * idf);
  });
  return vec;
}

function sparseCosineSimilarity(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  a.forEach((val, key) => {
    normA += val * val;
    const bVal = b.get(key);
    if (bVal !== undefined) dot += val * bVal;
  });
  b.forEach((val) => {
    normB += val * val;
  });
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function computeCriticalKeywordSignal(clauseTextLower: string, rule: LegalRule): {
  hits: number;
  ratio: number;
} {
  let hits = 0;
  for (const kw of rule.kata_kunci_kritis) {
    if (clauseTextLower.includes(kw.toLowerCase())) {
      hits++;
    }
  }
  return {
    hits,
    ratio: hits / Math.max(1, rule.kata_kunci_kritis.length),
  };
}

// ======================================================
// CLAUSE SPLITTER (Pasal \d+)
// ======================================================
export function splitContractIntoClauses(rawText: string): ParsedClause[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const pasalRegex = /(?:^|\n)\s*(Pasal\s+\d+)(?:\s*[-–:.]|\s*\n|\s+)(.*)/gi;
  const matches = Array.from(normalized.matchAll(pasalRegex));

  if (matches.length === 0) {
    // Fallback if user pastes clauses without "Pasal N" headers
    const paragraphs = normalized
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter((p) => p.length > 20);

    return paragraphs.map((p, idx) => ({
      id: `clause-${idx + 1}`,
      pasalLabel: `Klausul ${idx + 1}`,
      judulPasal: p.split('\n')[0].slice(0, 64),
      rawText: p,
    }));
  }

  const clauses: ParsedClause[] = [];

  for (let i = 0; i < matches.length; i++) {
    const current = matches[i];
    const next = matches[i + 1];

    const matchStart = current.index ?? 0;
    const blockStart = normalized[matchStart] === '\n' ? matchStart + 1 : matchStart;
    const blockEnd = next?.index ?? normalized.length;

    const fullBlock = normalized.slice(blockStart, blockEnd).trim();
    const pasalNumMatch = current[1].match(/\d+/);
    const pasalNumber = pasalNumMatch ? pasalNumMatch[0] : String(i + 1);
    const pasalLabel = `Pasal ${pasalNumber}`;

    // Extract clean title from the header line if present
    const firstLine = fullBlock.split('\n')[0] ?? '';
    const titlePart = firstLine
      .replace(/^Pasal\s+\d+\s*[-–:.]?\s*/i, '')
      .trim();
    const judulPasal = titlePart.length > 0 && titlePart.length <= 90
      ? titlePart
      : `Ketentuan ${pasalLabel}`;

    clauses.push({
      id: `pasal-${pasalNumber}-${i}`,
      pasalLabel,
      judulPasal,
      rawText: fullBlock,
    });
  }

  return clauses;
}

// ======================================================
// MAIN CLIENT-SIDE CONTRACT ANALYSIS PIPELINE
// ======================================================
export async function analyzeContract(
  contractText: string,
  category: ContractCategory,
  baseValue: number,
): Promise<AuditReport> {
  const startedAt = performance.now();
  const parsedClauses = splitContractIntoClauses(contractText);
  const categoryRules = legalRules.filter((r) => r.kategori === category);

  const useNeural = extractorInstance !== null && ruleEmbeddingCache.size >= legalRules.length;
  const engineUsed: EngineMode = useNeural ? 'transformers-e5' : 'tfidf-ngram';

  const analyzedClauses: AnalyzedClause[] = [];

  for (const clause of parsedClauses) {
    const clauseLower = clause.rawText.toLowerCase();
    const clauseTokens = tokenizeNgrams(clause.rawText);
    const clauseTfIdf = toTfIdfVector(clauseTokens);

    let neuralVec: number[] | null = null;
    if (useNeural && extractorInstance) {
      try {
        const out = await extractorInstance(`query: ${clause.rawText}`, {
          pooling: 'mean',
          normalize: true,
        });
        neuralVec = Array.from(out.data);
      } catch {
        neuralVec = null;
      }
    }

    let bestRule: LegalRule | null = null;
    let bestScore = 0;

    for (const rule of categoryRules) {
      const ruleIdx = legalRules.findIndex((r) => r.id === rule.id);
      const ruleTfIdf = toTfIdfVector(RULE_DOC_TOKENS[ruleIdx] ?? []);

      const tfidfSim = sparseCosineSimilarity(clauseTfIdf, ruleTfIdf);
      const kwSignal = computeCriticalKeywordSignal(clauseLower, rule);

      let semanticComponent = 0;

      if (neuralVec && ruleEmbeddingCache.has(rule.id)) {
        const rawCos = cosineSimilarity(neuralVec, ruleEmbeddingCache.get(rule.id)!);
        // multilingual-e5-small raw cosine typically spans [0.72, 0.94]
        const calibratedE5 = Math.max(0, Math.min(1, (rawCos - 0.74) / 0.18));
        // Blend E5 semantic vector + TF-IDF + critical Indonesian legal N-gram signal
        semanticComponent =
          calibratedE5 * 0.48 +
          Math.min(1, tfidfSim * 2.1) * 0.24 +
          Math.min(1, kwSignal.hits >= 2 ? 0.85 + kwSignal.ratio * 0.15 : kwSignal.ratio * 0.8) * 0.28;
      } else {
        // Pure local TF-IDF + N-Gram Semantic Keyword Matcher
        const tfidfScaled = Math.min(1, tfidfSim * 2.35);
        const kwScaled =
          kwSignal.hits >= 3
            ? 0.94
            : kwSignal.hits === 2
              ? 0.82
              : kwSignal.hits === 1
                ? 0.46
                : 0;
        semanticComponent = tfidfScaled * 0.45 + kwScaled * 0.55;
      }

      // Guardrail: prevent false positives on benign clauses that have zero critical trap signals
      // unless semantic similarity alone is extraordinarily high
      if (kwSignal.hits === 0 && tfidfSim < 0.22) {
        semanticComponent = Math.min(semanticComponent, 0.48);
      }

      const pctScore = Math.round(Math.min(98, Math.max(8, semanticComponent * 100)));

      if (pctScore > bestScore) {
        bestScore = pctScore;
        bestRule = rule;
      }
    }

    // Threshold: >= 64% triggers risk flag (MERAH or KUNING); < 64% is safe (HIJAU)
    const isFlagged = bestRule !== null && bestScore >= 64;
    const entities = extractEntities(clause.rawText);

    if (isFlagged && bestRule) {
      const impact = bestRule.rumus_dampak(entities, baseValue);
      const filledPenjelasan = fillTemplate(bestRule.penjelasan_awam, {
        pasalKontrak: clause.pasalLabel,
        dasarHukum: bestRule.dasar_hukum,
        entities,
        kerugianAmount: impact.amount,
      });
      const filledNegosiasi = fillTemplate(bestRule.template_negosiasi, {
        pasalKontrak: clause.pasalLabel,
        dasarHukum: bestRule.dasar_hukum,
        entities,
        kerugianAmount: impact.amount,
      });

      analyzedClauses.push({
        id: clause.id,
        pasalLabel: clause.pasalLabel,
        judulPasal: clause.judulPasal,
        rawText: clause.rawText,
        status: bestRule.tingkat_bahaya,
        similarityScore: bestScore,
        matchedRule: bestRule,
        entities,
        simulasiKerugian: impact,
        filledPenjelasan,
        filledNegosiasi,
      });
    } else {
      analyzedClauses.push({
        id: clause.id,
        pasalLabel: clause.pasalLabel,
        judulPasal: clause.judulPasal,
        rawText: clause.rawText,
        status: 'HIJAU',
        similarityScore: bestScore,
        matchedRule: null,
        entities,
        simulasiKerugian: { amount: 0, formulaLabel: 'Tidak ada potensi kerugian klausul jebakan' },
        filledPenjelasan:
          'Klausul ini bersifat standar dan tidak terdeteksi mengandung pola jebakan hukum yang merugikan pihak lemah.',
        filledNegosiasi: '',
      });
    }
  }

  // Sort: MERAH first, then KUNING, then HIJAU
  const statusWeight = { MERAH: 0, KUNING: 1, HIJAU: 2 };
  analyzedClauses.sort((a, b) => {
    const diff = statusWeight[a.status] - statusWeight[b.status];
    if (diff !== 0) return diff;
    return b.similarityScore - a.similarityScore;
  });

  const jumlahMerah = analyzedClauses.filter((c) => c.status === 'MERAH').length;
  const jumlahKuning = analyzedClauses.filter((c) => c.status === 'KUNING').length;
  const jumlahHijau = analyzedClauses.filter((c) => c.status === 'HIJAU').length;

  const totalPotensiKerugian = analyzedClauses.reduce(
    (sum, c) => sum + c.simulasiKerugian.amount,
    0,
  );

  // Calculate Contract Safety Score (0 - 100)
  // Each MERAH deducts 24 pts (scaled slightly for short docs), each KUNING deducts 12 pts
  const penalty = jumlahMerah * 24 + jumlahKuning * 12;
  const skorKeamanan =
    analyzedClauses.length === 0 ? 100 : Math.max(8, Math.min(100, 100 - penalty));

  return {
    analyzedAt: new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    category,
    baseValue,
    skorKeamanan,
    totalPasal: analyzedClauses.length,
    jumlahMerah,
    jumlahKuning,
    jumlahHijau,
    totalPotensiKerugian,
    engineUsed,
    durationMs: Math.max(12, Math.round(performance.now() - startedAt)),
    clauses: analyzedClauses,
  };
}
