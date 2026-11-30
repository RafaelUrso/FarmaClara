import { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  X,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Plus,
  Check,
  FileSearch,
} from 'lucide-react';
import type { Medicamento, TipoMedicamento } from '../types/medication';
import { searchMedicamentos, formatCurrency } from '../utils/search';
import { TipoBadge } from './TypeAndStatusLabels';

interface SearchSectionProps {
  catalog: Medicamento[];
  isLoading: boolean;
  error: string | null;
  query: string;
  onQueryChange: (value: string) => void;
  tipoFilter: TipoMedicamento | 'Todos';
  onTipoFilterChange: (tipo: TipoMedicamento | 'Todos') => void;
  onSelectMedication: (med: Medicamento) => void;
  onToggleChecklist: (med: Medicamento) => void;
  checklistIds: Set<string>;
  onRetry: () => void;
}

const FILTER_OPTIONS: Array<TipoMedicamento | 'Todos'> = [
  'Todos',
  'Referência',
  'Genérico',
  'Similar',
];

const QUICK_EXAMPLES = ['losartna', 'omeprasol', 'Metformina', 'Dipirona'];

export function SearchSection({
  catalog,
  isLoading,
  error,
  query,
  onQueryChange,
  tipoFilter,
  onTipoFilterChange,
  onSelectMedication,
  onToggleChecklist,
  checklistIds,
  onRetry,
}: SearchSectionProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(
    () => searchMedicamentos(catalog, query, tipoFilter),
    [catalog, query, tipoFilter]
  );

  const autocompleteItems = useMemo(() => matches.slice(0, 8), [matches]);

  const hasOnlyApproximateMatches = useMemo(() => {
    if (!query.trim() || matches.length === 0) return false;
    return matches.every((m) => m.isApproximate);
  }, [query, matches]);

  const typeCounts = useMemo(() => {
    const base = searchMedicamentos(catalog, query, 'Todos');
    const counts: Record<TipoMedicamento | 'Todos', number> = {
      Todos: base.length,
      Referência: 0,
      Genérico: 0,
      Similar: 0,
    };
    for (const item of base) {
      counts[item.medicamento.tipo] += 1;
    }
    return counts;
  }, [catalog, query]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
        setHighlightedIndex(-1);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [query, tipoFilter]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isDropdownOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsDropdownOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        autocompleteItems.length === 0 ? -1 : (prev + 1) % autocompleteItems.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        autocompleteItems.length === 0
          ? -1
          : prev <= 0
          ? autocompleteItems.length - 1
          : prev - 1
      );
    } else if (e.key === 'Enter') {
      if (isDropdownOpen && highlightedIndex >= 0 && autocompleteItems[highlightedIndex]) {
        e.preventDefault();
        setIsDropdownOpen(false);
        onSelectMedication(autocompleteItems[highlightedIndex].medicamento);
      } else if (query.trim() && autocompleteItems.length === 1) {
        e.preventDefault();
        setIsDropdownOpen(false);
        onSelectMedication(autocompleteItems[0].medicamento);
      }
    } else if (e.key === 'Escape') {
      setIsDropdownOpen(false);
      setHighlightedIndex(-1);
    }
  }

  function handleClearSearch() {
    onQueryChange('');
    onTipoFilterChange('Todos');
    setIsDropdownOpen(false);
    inputRef.current?.focus();
  }

  return (
    <section aria-labelledby="titulo-consulta" className="space-y-8">
      {/* Institutional Hero Search Area */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 lg:p-10">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-blue-800 tracking-wide mb-2">
            Consulta pública aberta · ANVISA e CMED
          </p>
          <h1
            id="titulo-consulta"
            className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-tight"
          >
            Consulte registros sanitários e o Preço Máximo ao Consumidor
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Pesquise pelo nome comercial ou pelo princípio ativo, verifique o teto legal da tabela
            CMED, compare o valor cobrado na farmácia e visualize alternativas com a mesma
            substância ativa.
          </p>
        </div>

        {/* Search Input + Autocomplete Combobox */}
        <div className="mt-7 max-w-3xl" ref={containerRef}>
          <label
            htmlFor="campo-busca-medicamento"
            className="block text-sm font-semibold text-slate-800 mb-2"
          >
            Nome comercial ou princípio ativo
          </label>
          <div className="relative">
            <Search
              className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="campo-busca-medicamento"
              type="text"
              role="combobox"
              aria-expanded={isDropdownOpen && query.trim().length > 0 && autocompleteItems.length > 0}
              aria-controls="lista-autocompletar-medicamentos"
              aria-autocomplete="list"
              aria-activedescendant={
                highlightedIndex >= 0 && autocompleteItems[highlightedIndex]
                  ? `opcao-medicamento-${autocompleteItems[highlightedIndex].medicamento.id}`
                  : undefined
              }
              aria-label="Buscar medicamento por nome comercial ou princípio ativo"
              value={query}
              onChange={(e) => {
                onQueryChange(e.target.value);
                setIsDropdownOpen(true);
              }}
              onFocus={() => {
                if (query.trim().length > 0) setIsDropdownOpen(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ex.: Losartana, Cozaar, Omeprazol, Dipirona..."
              className="w-full h-12 sm:h-13 pl-11 pr-11 text-sm sm:text-base text-slate-900 bg-white border border-slate-300 rounded-md placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-100 focus:outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Limpar texto da busca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            {/* Autocomplete Dropdown */}
            {isDropdownOpen && query.trim().length > 0 && !isLoading && !error && (
              <div
                id="lista-autocompletar-medicamentos"
                role="listbox"
                aria-label="Sugestões de medicamentos"
                className="absolute left-0 right-0 top-full mt-1.5 z-20 bg-white border border-slate-300 rounded-md shadow-lg overflow-hidden"
              >
                {autocompleteItems.length === 0 ? (
                  <div className="px-4 py-4 text-sm text-slate-600 flex items-center justify-between gap-4">
                    <span>Nenhum medicamento encontrado para &ldquo;{query}&rdquo;.</span>
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="text-xs font-semibold text-blue-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Limpar busca
                    </button>
                  </div>
                ) : (
                  <>
                    {hasOnlyApproximateMatches && (
                      <div className="px-4 py-2 bg-blue-50 border-b border-blue-100 text-xs text-blue-900">
                        Correspondência aproximada para &ldquo;{query}&rdquo; (busca tolerante a
                        erros de digitação).
                      </div>
                    )}
                    <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                      {autocompleteItems.map(({ medicamento }, idx) => {
                        const isHighlighted = idx === highlightedIndex;
                        return (
                          <li
                            key={medicamento.id}
                            id={`opcao-medicamento-${medicamento.id}`}
                            role="option"
                            aria-selected={isHighlighted}
                          >
                            <button
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onMouseEnter={() => setHighlightedIndex(idx)}
                              onClick={() => {
                                setIsDropdownOpen(false);
                                onSelectMedication(medicamento);
                              }}
                              className={`w-full px-4 py-3 text-left flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                                isHighlighted ? 'bg-blue-50' : 'bg-white hover:bg-slate-50'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-semibold text-sm text-slate-900">
                                    {medicamento.nome_comercial}
                                  </span>
                                  <TipoBadge tipo={medicamento.tipo} />
                                </div>
                                <p className="text-xs text-slate-600 mt-0.5 truncate">
                                  {medicamento.principio_ativo}
                                  <span aria-hidden="true"> · </span>
                                  {medicamento.fabricante?.nome || 'Fabricante não informado'}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="block text-[11px] text-slate-500">PMC máximo</span>
                                <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                                  {formatCurrency(medicamento.preco?.preco_maximo_consumidor)}
                                </span>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Typo-tolerant quick search examples */}
          <div className="mt-3 flex items-center gap-2 flex-wrap text-xs text-slate-600">
            <span>Testar busca (com tolerância a digitação):</span>
            {QUICK_EXAMPLES.map((term, index) => (
              <span key={term} className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onQueryChange(term);
                    setIsDropdownOpen(true);
                    inputRef.current?.focus();
                  }}
                  className="font-medium text-blue-800 hover:text-blue-950 hover:underline cursor-pointer"
                >
                  {term}
                </button>
                {index < QUICK_EXAMPLES.length - 1 && (
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>

        {/* Filter Bar by Medication Type */}
        <div className="mt-6 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filtrar resultados por tipo de medicamento"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md self-start"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = tipoFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onTipoFilterChange(option)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-blue-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{option}</span>
                  {!isLoading && !error && (
                    <span className="ml-1.5 font-mono tabular-nums text-xs text-slate-500">
                      ({typeCounts[option]})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {!isLoading && !error && (
            <p className="text-xs sm:text-sm text-slate-600 tabular-nums">
              {matches.length === 1
                ? '1 medicamento exibido'
                : `${matches.length} medicamentos exibidos`}
              {query.trim() ? ` para "${query.trim()}"` : ''}
            </p>
          )}
        </div>
      </div>

      {/* Results Area: Loading / Error / Empty / Populated */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {isLoading ? (
          <div aria-busy="true" aria-label="Carregando catálogo de medicamentos" className="p-6">
            <div className="flex items-center gap-3 mb-6">
              <div
                className="w-5 h-5 border-2 border-blue-800 border-t-transparent rounded-full animate-spin"
                aria-hidden="true"
              />
              <span className="text-sm font-medium text-slate-700">
                Carregando registros sanitários e tabela de preços CMED...
              </span>
            </div>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((row) => (
                <div
                  key={row}
                  className="h-14 bg-slate-100 rounded animate-pulse flex items-center justify-between px-4"
                >
                  <div className="space-y-2 w-1/2">
                    <div className="h-3.5 bg-slate-200 rounded w-2/3" />
                    <div className="h-2.5 bg-slate-200 rounded w-1/2" />
                  </div>
                  <div className="h-4 bg-slate-200 rounded w-20" />
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div role="alert" className="p-8 sm:p-10 text-center max-w-xl mx-auto">
            <div className="w-11 h-11 rounded-md bg-red-50 border border-red-200 text-red-700 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Falha ao carregar o catálogo de medicamentos
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-800 rounded-md hover:bg-blue-900 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Tentar novamente
            </button>
          </div>
        ) : matches.length === 0 ? (
          <div className="p-8 sm:p-12 text-center max-w-xl mx-auto">
            <div className="w-11 h-11 rounded-md bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center mx-auto mb-4">
              <FileSearch className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Nenhum medicamento encontrado
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Não localizamos registros correspondentes
              {query.trim() ? ` a "${query.trim()}"` : ''}
              {tipoFilter !== 'Todos' ? ` no filtro ${tipoFilter}` : ''}. Verifique a ortografia ou
              tente buscar pelo princípio ativo.
            </p>
            <button
              type="button"
              onClick={handleClearSearch}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-800 rounded-md hover:bg-blue-900 transition-colors cursor-pointer"
            >
              Limpar busca
            </button>
          </div>
        ) : (
          <>
            {hasOnlyApproximateMatches && (
              <div className="px-6 py-3 bg-blue-50 border-b border-blue-200 text-xs sm:text-sm text-blue-950">
                Exibindo correspondências aproximadas para{' '}
                <strong className="font-semibold">&ldquo;{query.trim()}&rdquo;</strong>.
              </div>
            )}

            {/* Desktop Data Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th scope="col" className="py-3.5 pl-6 pr-4">
                      Medicamento e Princípio Ativo
                    </th>
                    <th scope="col" className="py-3.5 px-4">
                      Tipo
                    </th>
                    <th scope="col" className="py-3.5 px-4">
                      Fabricante
                    </th>
                    <th scope="col" className="py-3.5 px-4 text-right">
                      PMC (Teto Legal)
                    </th>
                    <th scope="col" className="py-3.5 pl-4 pr-6 text-right">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {matches.map(({ medicamento }) => {
                    const inChecklist = checklistIds.has(medicamento.id);
                    return (
                      <tr
                        key={medicamento.id}
                        className="hover:bg-blue-50/40 transition-colors group"
                      >
                        <td className="py-4 pl-6 pr-4 align-top">
                          <button
                            type="button"
                            onClick={() => onSelectMedication(medicamento)}
                            className="text-left block w-full cursor-pointer"
                          >
                            <span className="font-semibold text-slate-900 group-hover:text-blue-800 transition-colors">
                              {medicamento.nome_comercial}
                            </span>
                            <span className="block text-xs text-slate-600 mt-0.5">
                              {medicamento.principio_ativo}
                              <span aria-hidden="true"> · </span>
                              <span className="text-slate-500">{medicamento.apresentacao}</span>
                            </span>
                          </button>
                        </td>
                        <td className="py-4 px-4 align-top">
                          <TipoBadge tipo={medicamento.tipo} />
                        </td>
                        <td className="py-4 px-4 align-top text-slate-700 text-xs">
                          <span className="block font-medium text-slate-800">
                            {medicamento.fabricante?.nome || 'Não informado'}
                          </span>
                          <span className="block font-mono tabular-nums text-slate-500 mt-0.5">
                            Reg. {medicamento.numero_registro}
                          </span>
                        </td>
                        <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                          <span className="font-mono tabular-nums font-semibold text-slate-900">
                            {formatCurrency(medicamento.preco?.preco_maximo_consumidor)}
                          </span>
                          <span className="block font-mono tabular-nums text-[11px] text-slate-500 mt-0.5">
                            PF {formatCurrency(medicamento.preco?.preco_fabrica)}
                          </span>
                        </td>
                        <td className="py-4 pl-4 pr-6 align-top text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onToggleChecklist(medicamento)}
                              aria-pressed={inChecklist}
                              aria-label={
                                inChecklist
                                  ? `Remover ${medicamento.nome_comercial} da Lista de Verificação`
                                  : `Adicionar ${medicamento.nome_comercial} à Lista de Verificação`
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                inChecklist
                                  ? 'bg-blue-50 text-blue-900 border-blue-300 hover:bg-blue-100'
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
                              onClick={() => onSelectMedication(medicamento)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <span>Ver ficha</span>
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

            {/* Mobile Responsive List */}
            <ul className="md:hidden divide-y divide-slate-200">
              {matches.map(({ medicamento }) => {
                const inChecklist = checklistIds.has(medicamento.id);
                return (
                  <li key={medicamento.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectMedication(medicamento)}
                        className="text-left min-w-0 cursor-pointer"
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-base text-slate-900">
                            {medicamento.nome_comercial}
                          </span>
                          <TipoBadge tipo={medicamento.tipo} />
                        </div>
                        <p className="text-sm text-slate-700 mt-0.5">
                          {medicamento.principio_ativo}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">{medicamento.apresentacao}</p>
                      </button>
                      <div className="text-right shrink-0">
                        <span className="block text-[11px] text-slate-500">PMC</span>
                        <span className="font-mono tabular-nums text-sm font-bold text-slate-900">
                          {formatCurrency(medicamento.preco?.preco_maximo_consumidor)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => onToggleChecklist(medicamento)}
                        aria-pressed={inChecklist}
                        className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded border transition-colors cursor-pointer ${
                          inChecklist
                            ? 'bg-blue-50 text-blue-900 border-blue-300'
                            : 'bg-white text-slate-700 border-slate-300'
                        }`}
                      >
                        {inChecklist ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-blue-800" aria-hidden="true" />
                            <span>Na Lista de Verificação</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Adicionar à Lista</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectMedication(medicamento)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-800 rounded hover:bg-blue-900 transition-colors cursor-pointer"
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
      </div>
    </section>
  );
}
