import {
  Briefcase,
  Building2,
  FileSearch,
  FileText,
  FileUp,
  Landmark,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { sampleContracts } from '../data/sampleContracts';
import type { ContractCategory, ExtractionProgress, SampleContract } from '../types/legal';
import { extractTextFromImage, extractTextFromPdf } from '../utils/documentExtractor';

interface InputWorkspaceProps {
  category: ContractCategory;
  onCategoryChange: (cat: ContractCategory) => void;
  baseValueInput: string;
  onBaseValueChange: (val: string) => void;
  contractText: string;
  onContractTextChange: (text: string) => void;
  onRunAudit: (overrideText?: string, overrideCategory?: ContractCategory, overrideBase?: number) => void;
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
  isAnalyzing: boolean;
}

const CATEGORY_OPTIONS: {
  id: ContractCategory;
  label: string;
  baseLabel: string;
  placeholder: string;
  icon: typeof Briefcase;
}[] = [
  {
    id: 'kerja',
    label: 'Kontrak Kerja / Magang',
    baseLabel: 'Gaji Pokok Bulanan (Opsional)',
    placeholder: 'Contoh: 5500000',
    icon: Briefcase,
  },
  {
    id: 'sewa',
    label: 'Sewa Kos / Properti',
    baseLabel: 'Biaya Sewa per Bulan (Opsional)',
    placeholder: 'Contoh: 1800000',
    icon: Building2,
  },
  {
    id: 'pinjaman',
    label: 'Pinjaman / Cicilan',
    baseLabel: 'Nilai Pokok Pinjaman (Opsional)',
    placeholder: 'Contoh: 10000000',
    icon: Landmark,
  },
];

export function InputWorkspace({
  category,
  onCategoryChange,
  baseValueInput,
  onBaseValueChange,
  contractText,
  onContractTextChange,
  onRunAudit,
  onNotify,
  isAnalyzing,
}: InputWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('paste');
  const [isDragging, setIsDragging] = useState(false);
  const [extraction, setExtraction] = useState<ExtractionProgress>({
    active: false,
    sourceType: null,
    fileName: '',
    percent: 0,
    statusText: '',
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedCategoryMeta =
    CATEGORY_OPTIONS.find((c) => c.id === category) ?? CATEGORY_OPTIONS[0];

  const handleFileProcess = async (file: File) => {
    const lowerName = file.name.toLowerCase();
    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
    const isImage =
      file.type.startsWith('image/') ||
      lowerName.endsWith('.jpg') ||
      lowerName.endsWith('.jpeg') ||
      lowerName.endsWith('.png');

    if (!isPdf && !isImage) {
      onNotify('Format file tidak didukung. Gunakan file PDF, JPG, atau PNG.', 'error');
      return;
    }

    try {
      const extracted = isPdf
        ? await extractTextFromPdf(file, setExtraction)
        : await extractTextFromImage(file, setExtraction);

      onContractTextChange(extracted);
      setActiveTab('paste');
      onNotify(`Berhasil mengekstrak teks dari ${file.name} secara lokal.`, 'success');
    } catch (err) {
      setExtraction({
        active: false,
        sourceType: null,
        fileName: '',
        percent: 0,
        statusText: '',
      });
      const message =
        err instanceof Error ? err.message : 'Gagal membaca dokumen di browser.';
      onNotify(message, 'error');
    }
  };

  const handleLoadSample = (sample: SampleContract) => {
    onCategoryChange(sample.category);
    onBaseValueChange(String(sample.recommendedBaseValue));
    onContractTextChange(sample.text);
    setActiveTab('paste');
    onRunAudit(sample.text, sample.category, sample.recommendedBaseValue);
  };

  const parsedPasalCount = (contractText.match(/(?:^|\n)\s*Pasal\s+\d+/gi) ?? []).length;

  return (
    <section
      id="workspace-audit"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7"
    >
      {/* Step 1: Category & Base Value */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pb-6 border-b border-slate-200">
        <div className="lg:col-span-8">
          <label className="block text-xs font-semibold text-slate-600 mb-2.5">
            1. Pilih Kategori Kontrak
          </label>
          <div
            role="tablist"
            aria-label="Kategori Kontrak"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1 bg-slate-100 rounded-lg"
          >
            {CATEGORY_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = category === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(opt.id)}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4">
          <label
            htmlFor="nilai-dasar-input"
            className="block text-xs font-semibold text-slate-600 mb-2.5"
          >
            2. Nilai Dasar Kontrak (Rp) · {selectedCategoryMeta.baseLabel}
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-mono font-medium text-slate-500">
              Rp
            </span>
            <input
              id="nilai-dasar-input"
              type="text"
              inputMode="numeric"
              value={
                baseValueInput
                  ? Number(baseValueInput.replace(/\D/g, '')).toLocaleString('id-ID')
                  : ''
              }
              onChange={(e) => onBaseValueChange(e.target.value.replace(/\D/g, ''))}
              placeholder={selectedCategoryMeta.placeholder}
              className="w-full pl-10 pr-4 py-2.5 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900 transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Quick Demo Buttons */}
      <div className="py-5 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 font-display">
              Coba Contoh Kontrak Jebakan (Demo Sekali Klik)
            </h2>
            <p className="text-xs text-slate-500">
              Memuat 9 pasal lengkap (campuran pasal normal & 3 pasal jebakan berbahaya) dan langsung menjalankan audit lokal.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {sampleContracts.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleLoadSample(sample)}
              className="text-left px-4 py-3 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100 hover:border-slate-300 transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900 group-hover:text-slate-950">
                  {sample.label}
                </span>
                <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              </div>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                {sample.summary}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Multi-Mode Input Tabs */}
      <div className="pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'upload'
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileUp className="w-3.5 h-3.5" />
              <span>Upload Dokumen / Foto</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('paste')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'paste'
                  ? 'bg-white text-slate-900 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Tempel Teks Kontrak</span>
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
            <span>
              {parsedPasalCount > 0
                ? `${parsedPasalCount} pasal terdeteksi`
                : `${contractText.trim().length} karakter`}
            </span>
            {contractText.trim().length > 0 && (
              <button
                type="button"
                onClick={() => onContractTextChange('')}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Bersihkan</span>
              </button>
            )}
          </div>
        </div>

        {activeTab === 'upload' ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) void handleFileProcess(file);
            }}
            className={`border border-dashed rounded-xl p-8 text-center transition-colors ${
              isDragging
                ? 'border-slate-900 bg-slate-100'
                : 'border-slate-300 bg-slate-50/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFileProcess(file);
                e.target.value = '';
              }}
            />

            {extraction.active ? (
              <div className="max-w-md mx-auto space-y-3">
                <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-900">
                  <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
                  <span>{extraction.fileName}</span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-200"
                    style={{ width: `${extraction.percent}%` }}
                  />
                </div>
                <p className="text-xs text-slate-600 tabular-nums">
                  {extraction.statusText} ({extraction.percent}%)
                </p>
              </div>
            ) : (
              <div className="max-w-md mx-auto space-y-3">
                <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center mx-auto text-slate-700">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Tarik & lepaskan file kontrak (.PDF, .JPG, .PNG)
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Ekstraksi teks PDF (PDF.js) dan foto kertas kontrak (Tesseract OCR Bahasa Indonesia) berjalan 100% di browser Anda.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Pilih File dari Perangkat
                </button>
              </div>
            )}
          </div>
        ) : (
          <div>
            <textarea
              value={contractText}
              onChange={(e) => onContractTextChange(e.target.value)}
              rows={10}
              placeholder="Tempel isi perjanjian kontrak Anda di sini (contoh: Pasal 1 ..., Pasal 2 ..., dst.) atau klik salah satu tombol Contoh Kontrak Jebakan di atas..."
              className="w-full p-4 text-sm leading-relaxed bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900 transition-colors font-sans"
            />
          </div>
        )}

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Analisis memisahkan setiap pasal secara otomatis, mendeteksi nominal & persentase, dan mencocokkan ke basis aturan hukum Indonesia.
          </p>
          <button
            type="button"
            disabled={isAnalyzing || contractText.trim().length < 20}
            onClick={() => onRunAudit()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menganalisis Pasal...</span>
              </>
            ) : (
              <>
                <FileSearch className="w-4 h-4" />
                <span>Audit Kontrak Sekarang</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
