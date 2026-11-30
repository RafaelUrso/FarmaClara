import { ArrowRight, Check, Plus, TrendingDown } from 'lucide-react';
import type { Medicamento } from '../types/medication';
import { formatCurrency, formatPercent } from '../utils/search';
import { TipoBadge } from './TypeAndStatusLabels';

interface AlternativesListProps {
  currentMedication: Medicamento;
  alternatives: Medicamento[];
  onSelectMedication: (med: Medicamento) => void;
  onToggleChecklist: (med: Medicamento) => void;
  checklistIds: Set<string>;
}

export function AlternativesList({
  currentMedication,
  alternatives,
  onSelectMedication,
  onToggleChecklist,
  checklistIds,
}: AlternativesListProps) {
  const currentPmc = currentMedication.preco?.preco_maximo_consumidor ?? null;

  // Find lowest valid PMC among alternatives
  const lowestAlternativePmc = alternatives.reduce<number | null>((min, item) => {
    const val = item.preco?.preco_maximo_consumidor;
    if (val === null || val === undefined) return min;
    if (min === null || val < min) return val;
    return min;
  }, null);

  return (
    <section
      aria-labelledby="titulo-alternativas"
      className="bg-white border border-slate-200 rounded-lg overflow-hidden"
    >
      <div className="p-6 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <h2 id="titulo-alternativas" className="font-display text-lg font-bold text-slate-900">
              Alternativas com o mesmo princípio ativo
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Outros medicamentos registrados com{' '}
              <strong className="font-semibold text-slate-800">
                {currentMedication.principio_ativo}
              </strong>
              , ordenados do menor para o maior Preço Máximo ao Consumidor (PMC).
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0 pt-1">
            {alternatives.length === 1
              ? '1 alternativa encontrada'
              : `${alternatives.length} alternativas encontradas`}
          </span>
        </div>
      </div>

      {alternatives.length === 0 ? (
        <div className="p-6 text-sm text-slate-600">
          Não há outros medicamentos cadastrados nesta base com o mesmo princípio ativo (
          {currentMedication.principio_ativo}).
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th scope="col" className="py-3 pl-6 pr-4">
                    Medicamento e Fabricante
                  </th>
                  <th scope="col" className="py-3 px-4">
                    Tipo
                  </th>
                  <th scope="col" className="py-3 px-4 text-right">
                    PMC (Teto Legal)
                  </th>
                  <th scope="col" className="py-3 px-4 text-right">
                    Comparação com o item atual
                  </th>
                  <th scope="col" className="py-3 pl-4 pr-6 text-right">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {alternatives.map((alt) => {
                  const altPmc = alt.preco?.preco_maximo_consumidor ?? null;
                  const isCheapest =
                    lowestAlternativePmc !== null &&
                    altPmc !== null &&
                    altPmc === lowestAlternativePmc;
                  const inChecklist = checklistIds.has(alt.id);

                  let savingsDiff: number | null = null;
                  let savingsPct: number | null = null;
                  if (currentPmc !== null && currentPmc > 0 && altPmc !== null) {
                    savingsDiff = currentPmc - altPmc;
                    savingsPct = (savingsDiff / currentPmc) * 100;
                  }

                  return (
                    <tr
                      key={alt.id}
                      className={`transition-colors ${
                        isCheapest ? 'bg-emerald-50/45 hover:bg-emerald-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-4 pl-6 pr-4 align-top">
                        <button
                          type="button"
                          onClick={() => onSelectMedication(alt)}
                          className="text-left block cursor-pointer group"
                        >
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-slate-900 group-hover:text-blue-800 transition-colors">
                              {alt.nome_comercial}
                            </span>
                            {isCheapest && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-sm whitespace-nowrap">
                                <TrendingDown className="w-3 h-3" aria-hidden="true" />
                                Menor PMC
                              </span>
                            )}
                          </div>
                          <span className="block text-xs text-slate-600 mt-0.5">
                            {alt.fabricante?.nome || 'Fabricante não informado'}
                            <span aria-hidden="true"> · </span>
                            {alt.apresentacao}
                          </span>
                        </button>
                      </td>
                      <td className="py-4 px-4 align-top">
                        <TipoBadge tipo={alt.tipo} />
                      </td>
                      <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                        <span className="font-mono tabular-nums font-bold text-slate-900">
                          {formatCurrency(altPmc)}
                        </span>
                        <span className="block font-mono tabular-nums text-[11px] text-slate-500 mt-0.5">
                          PF {formatCurrency(alt.preco?.preco_fabrica)}
                        </span>
                      </td>
                      <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                        {savingsDiff === null || savingsPct === null ? (
                          <span className="text-xs text-slate-500">Sem base de comparação</span>
                        ) : savingsDiff > 0.005 ? (
                          <div className="text-emerald-800">
                            <span className="block font-mono tabular-nums font-semibold text-xs">
                              Economia de {formatCurrency(savingsDiff)}
                            </span>
                            <span className="block font-mono tabular-nums text-[11px] text-emerald-700">
                              -{formatPercent(savingsPct)} sobre o atual
                            </span>
                          </div>
                        ) : savingsDiff < -0.005 ? (
                          <div className="text-slate-600">
                            <span className="block font-mono tabular-nums text-xs">
                              +{formatCurrency(Math.abs(savingsDiff))} acima
                            </span>
                            <span className="block font-mono tabular-nums text-[11px] text-slate-500">
                              +{formatPercent(savingsPct)} sobre o atual
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-600">Mesmo PMC</span>
                        )}
                      </td>
                      <td className="py-4 pl-4 pr-6 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleChecklist(alt)}
                            aria-pressed={inChecklist}
                            aria-label={
                              inChecklist
                                ? `Remover ${alt.nome_comercial} da Lista de Verificação`
                                : `Adicionar ${alt.nome_comercial} à Lista de Verificação`
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              inChecklist
                                ? 'bg-blue-50 text-blue-900 border-blue-300'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {inChecklist ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-blue-800" aria-hidden="true" />
                                <span>Na lista</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Verificar</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectMedication(alt)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>Consultar</span>
                            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Alternative List */}
          <ul className="md:hidden divide-y divide-slate-200">
            {alternatives.map((alt) => {
              const altPmc = alt.preco?.preco_maximo_consumidor ?? null;
              const isCheapest =
                lowestAlternativePmc !== null &&
                altPmc !== null &&
                altPmc === lowestAlternativePmc;
              const inChecklist = checklistIds.has(alt.id);

              let savingsDiff: number | null = null;
              let savingsPct: number | null = null;
              if (currentPmc !== null && currentPmc > 0 && altPmc !== null) {
                savingsDiff = currentPmc - altPmc;
                savingsPct = (savingsDiff / currentPmc) * 100;
              }

              return (
                <li
                  key={alt.id}
                  className={`p-4 space-y-3 ${isCheapest ? 'bg-emerald-50/45' : 'bg-white'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-slate-900">
                          {alt.nome_comercial}
                        </span>
                        <TipoBadge tipo={alt.tipo} />
                        {isCheapest && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-sm">
                            Menor PMC
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        {alt.fabricante?.nome || 'Fabricante não informado'}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">{alt.apresentacao}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono tabular-nums font-bold text-sm text-slate-900">
                        {formatCurrency(altPmc)}
                      </span>
                      {savingsDiff !== null && savingsPct !== null && savingsDiff > 0.005 && (
                        <span className="block font-mono tabular-nums text-xs font-semibold text-emerald-800 mt-0.5">
                          -{formatCurrency(savingsDiff)} ({formatPercent(savingsPct)})
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                    <button
                      type="button"
                      onClick={() => onToggleChecklist(alt)}
                      aria-pressed={inChecklist}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border cursor-pointer ${
                        inChecklist
                          ? 'bg-blue-50 text-blue-900 border-blue-300'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {inChecklist ? 'Na Lista' : 'Adicionar à Lista'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectMedication(alt)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded cursor-pointer"
                    >
                      <span>Abrir ficha</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
