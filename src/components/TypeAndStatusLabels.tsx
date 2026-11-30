import { CheckCircle2, AlertTriangle } from 'lucide-react';
import type { TipoMedicamento } from '../types/medication';
import { normalizeText } from '../utils/search';

export function TipoBadge({ tipo }: { tipo: TipoMedicamento }) {
  const styles: Record<TipoMedicamento, string> = {
    Referência: 'bg-blue-50 text-blue-900 border-blue-200',
    Genérico: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    Similar: 'bg-slate-100 text-slate-800 border-slate-300',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold border rounded-sm whitespace-nowrap shrink-0 ${styles[tipo]}`}
    >
      {tipo}
    </span>
  );
}

export function SituacaoSelo({ situacao }: { situacao: string }) {
  const norm = normalizeText(situacao);
  const isAtivo =
    norm.includes('valido') ||
    norm.includes('ativo') ||
    norm.includes('regular') ||
    norm.includes('vigente');

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border rounded-sm whitespace-nowrap shrink-0 ${
        isAtivo
          ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
          : 'bg-amber-50 text-amber-900 border-amber-300'
      }`}
    >
      {isAtivo ? (
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
      ) : (
        <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      )}
      <span>{situacao}</span>
    </span>
  );
}
