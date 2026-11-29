import { useCallback, useEffect, useRef, useState } from 'react';
import { AuditDashboard } from './components/AuditDashboard';
import { Header } from './components/Header';
import { HowItWorksSection } from './components/HowItWorksSection';
import { InputWorkspace } from './components/InputWorkspace';
import { LegalKnowledgeSection } from './components/LegalKnowledgeSection';
import { Toast, type ToastMessage } from './components/Toast';
import type { AuditReport, ContractCategory, NeuralModelState } from './types/legal';
import {
  analyzeContract,
  getNeuralState,
  preloadNeuralModel,
  subscribeNeuralState,
} from './utils/edgeAiEngine';

export default function App() {
  const [category, setCategory] = useState<ContractCategory>('kerja');
  const [baseValueInput, setBaseValueInput] = useState<string>('5500000');
  const [contractText, setContractText] = useState<string>('');
  const [report, setReport] = useState<AuditReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [neuralState, setNeuralState] = useState<NeuralModelState>(getNeuralState);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeNeuralState(setNeuralState);
    // Start non-blocking Edge-AI model preload; TF-IDF + N-Gram remains immediately ready if loading/offline
    void preloadNeuralModel();
    return () => {
      unsubscribe();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback(
    (message: string, tone: 'success' | 'error' = 'success') => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3200);
    },
    [],
  );

  const handleRunAudit = async (
    overrideText?: string,
    overrideCategory?: ContractCategory,
    overrideBase?: number,
  ) => {
    const textToAnalyze = overrideText ?? contractText;
    const catToAnalyze = overrideCategory ?? category;
    const parsedBase =
      overrideBase ?? (Number(baseValueInput.replace(/\D/g, '')) || 0);

    if (textToAnalyze.trim().length < 20) {
      showToast('Masukkan atau unggah teks kontrak minimal 20 karakter.', 'error');
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeContract(textToAnalyze, catToAnalyze, parsedBase);
      setReport(result);

      if (overrideText !== undefined) {
        window.setTimeout(() => {
          document.getElementById('rapor-hasil')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }, 80);
      }
    } catch {
      showToast('Terjadi kendala saat menganalisis teks kontrak.', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} berhasil disalin ke clipboard.`, 'success');
    } catch {
      showToast('Gagal menyalin otomatis. Silakan salin teks secara manual.', 'error');
    }
  };

  const handleScrollToAudit = () => {
    document.getElementById('workspace-audit')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        neuralState={neuralState}
        onLoadNeural={() => {
          void preloadNeuralModel();
        }}
        onScrollToAudit={handleScrollToAudit}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Hero Intro */}
        <section className="space-y-3 max-w-3xl">
          <p className="text-xs font-semibold text-emerald-800">
            Perisai Anti-Zonk Sebelum Tanda Tangan Kontrak · Hukum Indonesia
          </p>
          <h1
            className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 font-display leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Deteksi Pasal Jebakan Sebelum Anda Menandatangani Kontrak.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Audit kontrak kerja PKWT, perjanjian sewa kos, dan kontrak pinjaman secara instan di browser Anda. Temukan potensi kerugian Rupiah dan dapatkan draf pesan negosiasi berbasis UU Ketenagakerjaan, KUHPerdata, serta POJK.
          </p>
        </section>

        {/* Input Workspace */}
        <InputWorkspace
          category={category}
          onCategoryChange={setCategory}
          baseValueInput={baseValueInput}
          onBaseValueChange={setBaseValueInput}
          contractText={contractText}
          onContractTextChange={setContractText}
          onRunAudit={handleRunAudit}
          onNotify={showToast}
          isAnalyzing={isAnalyzing}
        />

        {/* Audit Results Dashboard */}
        <AuditDashboard report={report} onCopyText={handleCopyText} />

        {/* Curated 18 Legal Rules Reference */}
        <LegalKnowledgeSection />

        {/* 4-Step Edge-AI Architecture */}
        <HowItWorksSection />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            <strong className="text-slate-800">PasalAman</strong> — Alat edukasi dan audit awal kontrak berbasis hukum Indonesia. Bukan pengganti nasihat hukum advokat resmi.
          </p>
          <p className="whitespace-nowrap">
            100% Client-Side Edge-AI · Privasi Terjamin
          </p>
        </div>
      </footer>

      <Toast toast={toast} />
    </div>
  );
}
