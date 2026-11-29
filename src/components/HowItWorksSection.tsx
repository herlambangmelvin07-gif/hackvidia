import { Cpu, FileScan, Lock, MessageSquareText } from 'lucide-react';

const STEPS = [
  {
    num: '01.',
    title: 'Ekstraksi Dokumen Lokal (PDF & OCR)',
    desc: 'File PDF dibaca langsung oleh PDF.js dan foto kertas kontrak diproses oleh Tesseract.js berbahasa Indonesia di memori browser tanpa upload ke cloud.',
    icon: FileScan,
  },
  {
    num: '02.',
    title: 'Pemecahan Pasal & Ekstraktor Entitas',
    desc: 'Setiap kontrak dipecah per pasal menggunakan Regex lalu diekstrak angka nominal Rupiah, kelipatan gaji, persentase bunga/denda, dan durasi.',
    icon: Cpu,
  },
  {
    num: '03.',
    title: 'Pencocokan Semantik Edge-AI',
    desc: 'Tiap pasal diukur kemiripannya terhadap 18 aturan hukum Indonesia dengan model multilingual-e5-small (Cosine Similarity) serta fallback TF-IDF + N-Gram lokal.',
    icon: Lock,
  },
  {
    num: '04.',
    title: 'Simulasi Kerugian & Draf Negosiasi',
    desc: 'Angka hasil ekstraksi disisipkan otomatis (slot-filling) ke rumus kerugian Rupiah dan template pesan negosiasi sopan berbasis rujukan pasal resmi.',
    icon: MessageSquareText,
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="cara-kerja"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5"
    >
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-display">
          Cara Kerja Arsitektur 100% Edge-AI
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Seluruh pemrosesan berlangsung di perangkat Anda. Tidak ada panggilan LLM eksternal atau penyimpanan dokumen di server.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.num} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-slate-400">
                  {step.num}
                </span>
                <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 font-display">
                {step.title}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                {step.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
