import { ClipboardCheck, AlertTriangle } from 'lucide-react';

export type ActiveView = 'consulta' | 'detalhe' | 'verificador' | 'sobre';

interface HeaderProps {
  activeView: ActiveView;
  onNavigateConsulta: () => void;
  onOpenVerificador: () => void;
  onOpenSobreDados: () => void;
  onJumpToTipos: () => void;
  checklistCount: number;
  duplicationCount: number;
}

export function Header({
  activeView,
  onNavigateConsulta,
  onOpenVerificador,
  onOpenSobreDados,
  onJumpToTipos,
  checklistCount,
  duplicationCount,
}: HeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={onNavigateConsulta}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group focus-visible:rounded cursor-pointer"
            aria-label="FarmaClara — Página inicial de consulta"
          >
            <span
              className="w-8 h-8 rounded bg-blue-800 text-white flex items-center justify-center shrink-0 transition-colors group-hover:bg-blue-900"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4.5 h-4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              FarmaClara
            </span>
          </button>

          {/* Zone 2: Clean single-line text navigation links (Desktop) */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={onNavigateConsulta}
              aria-current={activeView === 'consulta' || activeView === 'detalhe' ? 'page' : undefined}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                activeView === 'consulta' || activeView === 'detalhe'
                  ? 'border-blue-800 text-blue-900 font-semibold'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Consulta
            </button>
            <button
              type="button"
              onClick={onJumpToTipos}
              className="py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 border-transparent hover:text-slate-900 hover:border-slate-300 cursor-pointer"
            >
              Tipos de Medicamento
            </button>
            <button
              type="button"
              onClick={onOpenVerificador}
              aria-current={activeView === 'verificador' ? 'page' : undefined}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                activeView === 'verificador'
                  ? 'border-blue-800 text-blue-900 font-semibold'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Verificador
            </button>
            <button
              type="button"
              onClick={onOpenSobreDados}
              aria-current={activeView === 'sobre' ? 'page' : undefined}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                activeView === 'sobre'
                  ? 'border-blue-800 text-blue-900 font-semibold'
                  : 'border-transparent hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Sobre os dados
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenVerificador}
              aria-label={`Abrir Lista de Verificação com ${checklistCount} medicamentos${
                duplicationCount > 0 ? `, ${duplicationCount} alerta de duplicidade` : ''
              }`}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                duplicationCount > 0
                  ? 'bg-red-700 text-white hover:bg-red-800'
                  : activeView === 'verificador'
                  ? 'bg-blue-900 text-white'
                  : 'bg-blue-800 text-white hover:bg-blue-900'
              }`}
            >
              {duplicationCount > 0 ? (
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Lista de Verificação</span>
              <span className="sm:hidden">Lista</span>
              <span className="font-mono tabular-nums opacity-95">({checklistCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Bar (non-sticky to preserve mobile viewport height) */}
      <nav
        aria-label="Navegação principal móvel"
        className="md:hidden bg-white border-b border-slate-200 overflow-x-auto"
      >
        <div className="px-4 flex items-center gap-5 text-xs font-medium text-slate-600 min-w-max">
          <button
            type="button"
            onClick={onNavigateConsulta}
            aria-current={activeView === 'consulta' || activeView === 'detalhe' ? 'page' : undefined}
            className={`py-3 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              activeView === 'consulta' || activeView === 'detalhe'
                ? 'border-blue-800 text-blue-900 font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Consulta
          </button>
          <button
            type="button"
            onClick={onJumpToTipos}
            className="py-3 whitespace-nowrap shrink-0 border-b-2 border-transparent hover:text-slate-900 transition-colors"
          >
            Tipos de Medicamento
          </button>
          <button
            type="button"
            onClick={onOpenVerificador}
            aria-current={activeView === 'verificador' ? 'page' : undefined}
            className={`py-3 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              activeView === 'verificador'
                ? 'border-blue-800 text-blue-900 font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Verificador
          </button>
          <button
            type="button"
            onClick={onOpenSobreDados}
            aria-current={activeView === 'sobre' ? 'page' : undefined}
            className={`py-3 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
              activeView === 'sobre'
                ? 'border-blue-800 text-blue-900 font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Sobre os dados
          </button>
        </div>
      </nav>
    </>
  );
}
