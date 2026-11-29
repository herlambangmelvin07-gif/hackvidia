import { ShieldCheck } from 'lucide-react';
import type { NeuralModelState } from '../types/legal';

interface HeaderProps {
  neuralState: NeuralModelState;
  onLoadNeural: () => void;
  onScrollToAudit: () => void;
}

export function Header({
  neuralState,
  onLoadNeural,
  onScrollToAudit,
}: HeaderProps) {
  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <header className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-900 text-white">
            <ShieldCheck className="w-4.5 h-4.5" />
          </span>
          <span>PasalAman</span>
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <a
            href="#workspace-audit"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Workspace Audit
          </a>
          <a
            href="#rapor-hasil"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Rapor Audit
          </a>
          <a
            href="#basis-hukum"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Basis Hukum
          </a>
          <a
            href="#cara-kerja"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Cara Kerja
          </a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onScrollToAudit}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Mulai Audit
          </button>
        </div>
      </header>

      <div className="border-t border-slate-100 bg-emerald-50/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-emerald-100/90 border border-emerald-200 text-emerald-900 font-medium">
            <span>🔒 100% Offline Edge-AI — Dokumen Anda Tidak Pernah Dikirim ke Server</span>
          </div>

          <div className="flex items-center gap-3 text-slate-600">
            {neuralState === 'ready' ? (
              <span className="font-medium text-emerald-800">
                Mesin Aktif: Neural Embedding (multilingual-e5-small)
              </span>
            ) : neuralState === 'loading' ? (
              <span className="font-medium text-amber-800">
                Mengunduh model lokal E5-Small (TF-IDF lokal tetap siap)...
              </span>
            ) : (
              <div className="flex items-center gap-2.5">
                <span className="text-slate-600">
                  Mesin Lokal: TF-IDF + N-Gram Matcher
                </span>
                <button
                  type="button"
                  onClick={onLoadNeural}
                  className="text-slate-900 font-semibold underline underline-offset-2 hover:text-emerald-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Aktifkan Neural E5
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
