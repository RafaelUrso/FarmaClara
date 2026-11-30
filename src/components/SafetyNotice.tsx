import { ShieldAlert, AlertTriangle, RefreshCw } from 'lucide-react';
import type { DuplicidadeGrupo } from '../types/medication';

interface SafetyNoticeProps {
  hasTestData: boolean;
  sourceMode: 'supabase' | 'local-test';
  duplicidades: DuplicidadeGrupo[];
  onRetryConnection: () => void;
  onOpenVerificador: () => void;
  hideDuplicationBanner?: boolean;
}

export function SafetyNotice({
  hasTestData,
  sourceMode,
  duplicidades,
  onRetryConnection,
  onOpenVerificador,
  hideDuplicationBanner = false,
}: SafetyNoticeProps) {
  return (
    <div className="w-full">
      {/* Conditional Test Data Banner: hidden automatically when all records have is_dados_teste = false */}
      {hasTestData && (
        <div
          role="status"
          aria-live="polite"
          className="bg-amber-50 border-b border-amber-300 text-amber-950"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex items-start sm:items-center gap-2.5">
              <AlertTriangle
                className="w-4 h-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <p className="leading-snug">
                <strong className="font-semibold">Ambiente com Dados de Teste:</strong>{' '}
                {sourceMode === 'local-test'
                  ? 'Variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY não configuradas no ambiente. Exibindo catálogo de demonstração sinalizado com is_dados_teste = true.'
                  : 'Um ou mais registros retornados pelo banco estão marcados como dados de teste (is_dados_teste = true) e não substituem a consulta oficial.'}
              </p>
            </div>
            {sourceMode === 'local-test' && (
              <button
                type="button"
                onClick={onRetryConnection}
                className="inline-flex items-center gap-1.5 self-start sm:self-auto px-2.5 py-1 text-xs font-semibold text-amber-950 bg-white border border-amber-300 rounded hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Verificar conexão
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mandatory Fixed Safety Disclaimer visible across all screens */}
      <div
        role="note"
        aria-label="Aviso obrigatório de segurança sanitária"
        className="bg-blue-50 border-b border-blue-200 text-blue-950"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-start sm:items-center gap-2.5 text-xs sm:text-sm">
          <ShieldAlert
            className="w-4 h-4 text-blue-800 shrink-0 mt-0.5 sm:mt-0"
            aria-hidden="true"
          />
          <p className="leading-snug">
            Aviso: este sistema não substitui o médico ou o farmacêutico, não recomenda dose nem
            substituição. Consulte um médico ou farmacêutico antes de trocar um medicamento.
          </p>
        </div>
      </div>

      {/* Persistent Active Ingredient Duplication Warning if user has duplicates in checklist */}
      {!hideDuplicationBanner && duplicidades.length > 0 && (
        <div
          role="alert"
          className="bg-red-50 border-b border-red-300 text-red-950"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex items-start sm:items-center gap-2.5">
              <AlertTriangle
                className="w-4 h-4 text-red-700 shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <p className="leading-snug">
                <strong className="font-semibold">Alerta de Risco de Duplicidade:</strong>{' '}
                Sua Lista de Verificação possui{' '}
                {duplicidades.length === 1
                  ? `medicamentos com o mesmo princípio ativo (${duplicidades[0].principio_ativo_label}).`
                  : `${duplicidades.length} princípios ativos duplicados.`}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenVerificador}
              className="inline-flex items-center self-start sm:self-auto px-3 py-1 text-xs font-semibold text-white bg-red-700 rounded hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ver detalhes na lista
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
