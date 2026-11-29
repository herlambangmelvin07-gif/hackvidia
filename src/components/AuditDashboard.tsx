import {
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Fragment, useState } from 'react';
import type { AnalyzedClause, AuditReport } from '../types/legal';
import { formatRupiah } from '../utils/entityExtractor';

interface AuditDashboardProps {
  report: AuditReport | null;
  onCopyText: (text: string, label: string) => void;
}

function highlightEntitiesInText(text: string): React.ReactNode {
  const tokenRegex =
    /((?:Rp\.?|IDR)\s*[\d.,]+(?:\s*(?:juta|jt|ribu|rb|miliar))?(?:,-)?|\b\d+(?:[.,]\d+)?\s*(?:x|kali)\s*(?:gaji(?:\s*bulanan)?|upah|sewa(?:\s*bulanan)?|pokok)|\b\d+(?:[.,]\d+)?\s*(?:%|persen)(?:\s*(?:per\s+hari|per\s+bulan|\/hari|\/bulan))?)/gi;

  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      return (
        <mark
          key={idx}
          className="px-1 py-0.5 rounded bg-amber-100 text-slate-950 font-mono text-[13px] font-medium"
        >
          {part}
        </mark>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function RiskClauseCard({
  clause,
  onCopyText,
}: {
  clause: AnalyzedClause;
  onCopyText: (text: string, label: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const isRed = clause.status === 'MERAH';

  const handleCopy = () => {
    onCopyText(clause.filledNegosiasi, `Draf negosiasi ${clause.pasalLabel}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article
      className={`rounded-xl border bg-white overflow-hidden ${
        isRed ? 'border-red-300' : 'border-amber-300'
      }`}
    >
      {/* Card Header Strip */}
      <div
        className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-3 ${
          isRed
            ? 'bg-red-50/70 border-red-200'
            : 'bg-amber-50/70 border-amber-200'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {isRed ? (
            <AlertOctagon className="w-5 h-5 text-red-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`font-semibold ${
                  isRed ? 'text-red-700' : 'text-amber-800'
                }`}
              >
                {isRed ? 'Bahaya Tinggi · Merah' : 'Perlu Revisi · Kuning'}
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span className="font-mono font-semibold text-slate-700">
                {clause.pasalLabel}
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-600">
                Kemiripan {clause.similarityScore}%
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 font-display mt-0.5">
              {clause.matchedRule?.judul_risiko ?? clause.judulPasal}
            </h3>
          </div>
        </div>

        <div className="text-left sm:text-right shrink-0">
          <span className="block text-[11px] font-medium text-slate-500">
            Simulasi Kerugian Finansial
          </span>
          <span
            className={`text-base font-bold font-mono tabular-nums ${
              isRed ? 'text-red-700' : 'text-amber-800'
            }`}
          >
            {formatRupiah(clause.simulasiKerugian.amount)}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 space-y-5">
        {/* Quoted Contract Text */}
        <div>
          <span className="block text-xs font-semibold text-slate-500 mb-1.5">
            Kutipan Teks Bermasalah ({clause.pasalLabel})
          </span>
          <blockquote className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-sm leading-relaxed text-slate-800">
            {highlightEntitiesInText(clause.rawText)}
          </blockquote>
        </div>

        {/* Legal Basis + Plain Explanation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
              <Scale className="w-3.5 h-3.5 text-slate-700" />
              <span>Rujukan Hukum Resmi</span>
            </div>
            <p className="text-sm font-semibold text-slate-900">
              {clause.matchedRule?.dasar_hukum}
            </p>
            <p className="text-xs text-slate-500 mt-2">
              Basis perhitungan: {clause.simulasiKerugian.formulaLabel}
            </p>
          </div>

          <div className="lg:col-span-7 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="block text-xs font-semibold text-slate-700 mb-1">
              Penjelasan Bahasa Awam
            </span>
            <p className="text-sm leading-relaxed text-slate-700">
              {clause.filledPenjelasan}
            </p>
          </div>
        </div>

        {/* Negotiation Draft Box */}
        <div className="rounded-lg border border-slate-200 bg-slate-900 text-slate-100 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-semibold text-emerald-300">
              Draf Pesan Negosiasi Siap Kirim (WhatsApp / Email)
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-white text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Pesan</span>
                </>
              )}
            </button>
          </div>
          <p className="text-sm leading-relaxed text-slate-200">
            {clause.filledNegosiasi}
          </p>
        </div>
      </div>
    </article>
  );
}

export function AuditDashboard({ report, onCopyText }: AuditDashboardProps) {
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'MERAH' | 'KUNING'>('ALL');
  const [safeExpanded, setSafeExpanded] = useState(false);

  if (!report) {
    return (
      <section
        id="rapor-hasil"
        className="bg-white border border-slate-200 rounded-xl p-8 text-center"
      >
        <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-700 mb-3">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-slate-900 font-display">
          Belum Ada Hasil Audit Kontrak
        </h2>
        <p className="text-sm text-slate-500 max-w-lg mx-auto mt-1.5">
          Unggah dokumen PDF/foto kontrak, tempel teks perjanjian, atau klik salah satu tombol{' '}
          <strong className="text-slate-700">Contoh Kontrak Jebakan</strong> di atas untuk melihat rapor skor keamanan dan draf negosiasinya.
        </p>
      </section>
    );
  }

  const scoreColor =
    report.skorKeamanan >= 80
      ? 'text-emerald-700'
      : report.skorKeamanan >= 55
        ? 'text-amber-700'
        : 'text-red-700';

  const scoreBarColor =
    report.skorKeamanan >= 80
      ? 'bg-emerald-600'
      : report.skorKeamanan >= 55
        ? 'bg-amber-500'
        : 'bg-red-600';

  const scoreVerdict =
    report.skorKeamanan >= 80
      ? 'Relatif Aman Ditandatangani'
      : report.skorKeamanan >= 55
        ? 'Waspada — Perlu Negosiasi Revisi'
        : 'Berbahaya — Jangan Tanda Tangani Sebelum Revisi';

  const riskyClauses = report.clauses.filter((c) => {
    if (c.status === 'HIJAU') return false;
    if (filterStatus === 'ALL') return true;
    return c.status === filterStatus;
  });

  const safeClauses = report.clauses.filter((c) => c.status === 'HIJAU');

  const handleCopyAllDrafts = () => {
    const allRisky = report.clauses.filter((c) => c.status !== 'HIJAU');
    if (allRisky.length === 0) return;
    const compiled = allRisky
      .map(
        (c, i) =>
          `${i + 1}. ${c.pasalLabel} (${c.matchedRule?.judul_risiko ?? ''}):\n${c.filledNegosiasi}`,
      )
      .join('\n\n');
    onCopyText(compiled, `${allRisky.length} draf pesan negosiasi`);
  };

  return (
    <section id="rapor-hasil" className="space-y-6">
      {/* Summary Scoreboard */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-200">
          <div className="space-y-2 max-w-xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Rapor Audit Kontrak</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{report.totalPasal} pasal diperiksa</span>
              <span aria-hidden="true">·</span>
              <span>
                {report.engineUsed === 'transformers-e5'
                  ? 'Neural Edge-AI (E5-Small)'
                  : 'TF-IDF + N-Gram Lokal'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{report.durationMs} ms</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
              {scoreVerdict}
            </h2>
          </div>

          {/* Safety Gauge */}
          <div className="w-full lg:w-80 shrink-0">
            <div className="flex items-baseline justify-between mb-2">
              <span className="text-xs font-semibold text-slate-600">
                Skor Keamanan Kontrak
              </span>
              <span className={`text-3xl font-extrabold font-mono tabular-nums ${scoreColor}`}>
                {report.skorKeamanan}
                <span className="text-sm font-medium text-slate-400">/100</span>
              </span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
              <div
                className={`h-full transition-all duration-500 ${scoreBarColor}`}
                style={{ width: `${report.skorKeamanan}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400 font-mono tabular-nums mt-1">
              <span>0 (Risiko Ekstrem)</span>
              <span>100 (Aman)</span>
            </div>
          </div>
        </div>

        {/* 4-column Key Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
          <div className="p-3.5 rounded-lg bg-red-50/70 border border-red-200">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-red-700">
              <AlertOctagon className="w-4 h-4" />
              <span>Pasal Bahaya (Merah)</span>
            </div>
            <p className="text-2xl font-bold font-mono tabular-nums text-red-800 mt-1.5">
              {report.jumlahMerah}
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-200">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
              <AlertTriangle className="w-4 h-4" />
              <span>Perlu Revisi (Kuning)</span>
            </div>
            <p className="text-2xl font-bold font-mono tabular-nums text-amber-900 mt-1.5">
              {report.jumlahKuning}
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="w-4 h-4" />
              <span>Pasal Aman (Hijau)</span>
            </div>
            <p className="text-2xl font-bold font-mono tabular-nums text-emerald-900 mt-1.5">
              {report.jumlahHijau}
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-900 text-white border border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>Potensi Kerugian</span>
            </div>
            <p className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-white mt-1.5 truncate">
              {formatRupiah(report.totalPotensiKerugian)}
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Bulk Copy Bar for Risky Clauses */}
      {(report.jumlahMerah > 0 || report.jumlahKuning > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
            <button
              type="button"
              onClick={() => setFilterStatus('ALL')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                filterStatus === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua Bermasalah ({report.jumlahMerah + report.jumlahKuning})
            </button>
            <button
              type="button"
              onClick={() => setFilterStatus('MERAH')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                filterStatus === 'MERAH'
                  ? 'bg-red-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Merah ({report.jumlahMerah})
            </button>
            <button
              type="button"
              onClick={() => setFilterStatus('KUNING')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                filterStatus === 'KUNING'
                  ? 'bg-amber-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Kuning ({report.jumlahKuning})
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyAllDrafts}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Salin Semua Draf Negosiasi</span>
          </button>
        </div>
      )}

      {/* Risky Clause Cards (Merah & Kuning) */}
      {riskyClauses.length > 0 ? (
        <div className="space-y-4">
          {riskyClauses.map((clause) => (
            <RiskClauseCard
              key={clause.id}
              clause={clause}
              onCopyText={onCopyText}
            />
          ))}
        </div>
      ) : (
        filterStatus === 'ALL' && (
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-6 text-center">
            <CheckCircle2 className="w-7 h-7 text-emerald-700 mx-auto mb-2" />
            <h3 className="text-base font-bold text-emerald-950 font-display">
              Tidak Ditemukan Pasal Jebakan Berbahaya
            </h3>
            <p className="text-sm text-emerald-800 mt-1">
              Seluruh pasal yang diperiksa sesuai dengan standar perlindungan hukum kategori ini. Tetap baca teliti sebelum menandatangani.
            </p>
          </div>
        )
      )}

      {/* Safe Clauses Accordion (Hijau) */}
      {safeClauses.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <button
            type="button"
            aria-expanded={safeExpanded}
            onClick={() => setSafeExpanded((prev) => !prev)}
            className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <span className="text-sm font-bold text-slate-900 font-display">
                  Pasal Aman ({safeClauses.length} Pasal)
                </span>
                <p className="text-xs text-slate-500">
                  Klausul standar yang tidak terindikasi merugikan atau melanggar batas hukum.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 shrink-0">
              <span>{safeExpanded ? 'Tutup' : 'Lihat Detail'}</span>
              {safeExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </span>
          </button>

          {safeExpanded && (
            <div className="border-t border-slate-200 divide-y divide-slate-200">
              {safeClauses.map((clause) => (
                <div key={clause.id} className="p-4 sm:px-5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-emerald-700">
                        Aman · Hijau
                      </span>
                      <span className="text-slate-400" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono font-semibold text-slate-800">
                        {clause.pasalLabel}
                      </span>
                      <span className="text-slate-500">{clause.judulPasal}</span>
                    </div>
                    <span className="font-mono tabular-nums text-slate-400">
                      Skor risiko {clause.similarityScore}%
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {clause.rawText}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
