import { BookOpen } from 'lucide-react';
import { useState } from 'react';
import { legalRules } from '../data/legalRules';
import type { ContractCategory } from '../types/legal';

const CATEGORY_LABELS: Record<ContractCategory | 'all', string> = {
  all: 'Semua Aturan (18)',
  kerja: 'Kerja & PKWT (6)',
  sewa: 'Sewa Kos & Properti (6)',
  pinjaman: 'Pinjaman & Cicilan (6)',
};

export function LegalKnowledgeSection() {
  const [filter, setFilter] = useState<ContractCategory | 'all'>('all');

  const filteredRules =
    filter === 'all'
      ? legalRules
      : legalRules.filter((r) => r.kategori === filter);

  return (
    <section
      id="basis-hukum"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
            <BookOpen className="w-4 h-4 text-slate-700" />
            <span>Basis Pengetahuan Hukum Indonesia Terkurasi</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-display">
            18 Aturan Perlindungan Kontrak (UU Ketenagakerjaan, KUHPerdata, POJK)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(Object.keys(CATEGORY_LABELS) as (ContractCategory | 'all')[]).map(
            (key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filter === key
                    ? 'bg-white text-slate-900 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {CATEGORY_LABELS[key]}
              </button>
            ),
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
              <th className="py-2.5 pr-4 whitespace-nowrap">Kode</th>
              <th className="py-2.5 pr-4 whitespace-nowrap">Risiko Klausul</th>
              <th className="py-2.5 pr-4 whitespace-nowrap">Tingkat</th>
              <th className="py-2.5 pr-4 whitespace-nowrap">Dasar Hukum</th>
              <th className="py-2.5">Ringkasan Perlindungan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredRules.map((rule) => (
              <tr key={rule.id} className="hover:bg-slate-50/70 align-top">
                <td className="py-3 pr-4 font-mono text-xs font-semibold text-slate-600 whitespace-nowrap">
                  {rule.id}
                </td>
                <td className="py-3 pr-4 font-semibold text-slate-900 min-w-[200px]">
                  {rule.judul_risiko}
                </td>
                <td className="py-3 pr-4 whitespace-nowrap">
                  <span
                    className={`text-xs font-semibold ${
                      rule.tingkat_bahaya === 'MERAH'
                        ? 'text-red-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {rule.tingkat_bahaya === 'MERAH' ? 'Merah · Bahaya' : 'Kuning · Revisi'}
                  </span>
                </td>
                <td className="py-3 pr-4 text-xs font-medium text-slate-700 min-w-[210px]">
                  {rule.dasar_hukum}
                </td>
                <td className="py-3 text-xs leading-relaxed text-slate-600 min-w-[260px]">
                  {rule.pola_klausul_jebakan}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
