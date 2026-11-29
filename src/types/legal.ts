export type ContractCategory = 'kerja' | 'sewa' | 'pinjaman';

export type DangerLevel = 'MERAH' | 'KUNING';

export type ClauseStatus = 'MERAH' | 'KUNING' | 'HIJAU';

export type EngineMode = 'transformers-e5' | 'tfidf-ngram';

export type NeuralModelState = 'idle' | 'loading' | 'ready' | 'fallback';

export interface ExtractedEntities {
  nominals: { raw: string; value: number }[];
  multipliers: { raw: string; factor: number; unit: string }[];
  percentages: { raw: string; value: number; perPeriod?: string }[];
  durations: { raw: string; value: number; unit: 'jam' | 'hari' | 'bulan' | 'tahun' }[];
}

export interface ImpactCalculationResult {
  amount: number;
  formulaLabel: string;
}

export interface LegalRule {
  id: string;
  kategori: ContractCategory;
  judul_risiko: string;
  pola_klausul_jebakan: string;
  kata_kunci_kritis: string[];
  tingkat_bahaya: DangerLevel;
  dasar_hukum: string;
  penjelasan_awam: string;
  rumus_dampak: (entities: ExtractedEntities, baseValue: number) => ImpactCalculationResult;
  template_negosiasi: string;
}

export interface ParsedClause {
  id: string;
  pasalLabel: string;
  judulPasal: string;
  rawText: string;
}

export interface AnalyzedClause {
  id: string;
  pasalLabel: string;
  judulPasal: string;
  rawText: string;
  status: ClauseStatus;
  similarityScore: number; // 0 - 100
  matchedRule: LegalRule | null;
  entities: ExtractedEntities;
  simulasiKerugian: ImpactCalculationResult;
  filledPenjelasan: string;
  filledNegosiasi: string;
}

export interface AuditReport {
  analyzedAt: string;
  category: ContractCategory;
  baseValue: number;
  skorKeamanan: number; // 0 - 100
  totalPasal: number;
  jumlahMerah: number;
  jumlahKuning: number;
  jumlahHijau: number;
  totalPotensiKerugian: number;
  engineUsed: EngineMode;
  durationMs: number;
  clauses: AnalyzedClause[];
}

export interface ExtractionProgress {
  active: boolean;
  sourceType: 'pdf' | 'image' | null;
  fileName: string;
  percent: number;
  statusText: string;
}

export interface SampleContract {
  id: string;
  label: string;
  shortLabel: string;
  category: ContractCategory;
  recommendedBaseValue: number;
  baseValueHint: string;
  summary: string;
  text: string;
}
