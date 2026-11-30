import { useState, useEffect } from 'react';
import { Calculator, CheckCircle2, AlertOctagon, X } from 'lucide-react';
import { formatCurrency, formatPercent, parsePriceInput } from '../utils/search';

interface PharmacyComparatorProps {
  medicationId: string;
  pmc: number | null;
  pf: number | null;
  nomeComercial: string;
}

export function PharmacyComparator({
  medicationId,
  pmc,
  pf,
  nomeComercial,
}: PharmacyComparatorProps) {
  const [priceInput, setPriceInput] = useState('');

  // Reset input when user switches to a different medication
  useEffect(() => {
    setPriceInput('');
  }, [medicationId]);

  const parsedValue = parsePriceInput(priceInput);
  const hasValidPmc = pmc !== null && pmc > 0;
  const hasComparison = hasValidPmc && parsedValue !== null && parsedValue > 0;

  let status: 'below' | 'equal' | 'above' | null = null;
  let diffReais = 0;
  let diffPercent = 0;

  if (hasComparison && pmc !== null && parsedValue !== null) {
    diffReais = parsedValue - pmc;
    // Small epsilon for floating point currency rounding
    if (Math.abs(diffReais) < 0.005) {
      status = 'equal';
      diffReais = 0;
      diffPercent = 0;
    } else if (diffReais < 0) {
      status = 'below';
      diffPercent = ((pmc - parsedValue) / pmc) * 100;
    } else {
      status = 'above';
      diffPercent = ((parsedValue - pmc) / pmc) * 100;
    }
  }

  // Horizontal scale visual calculation (max bar = max(pmc, parsedValue) * 1.15)
  const scaleMax = hasComparison && pmc && parsedValue ? Math.max(pmc, parsedValue) * 1.1 : 100;
  const pmcMarkerPercent = hasComparison && pmc ? Math.min(98, (pmc / scaleMax) * 100) : 0;
  const pharmacyBarPercent =
    hasComparison && parsedValue ? Math.min(100, (parsedValue / scaleMax) * 100) : 0;

  return (
    <section
      aria-labelledby="titulo-comparador-farmacia"
      className="bg-white border border-slate-200 rounded-lg p-6"
    >
      <div className="flex items-start gap-3">
        <div
          className="w-9 h-9 rounded bg-blue-50 border border-blue-200 text-blue-800 flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <Calculator className="w-4.5 h-4.5" />
        </div>
        <div>
          <h2
            id="titulo-comparador-farmacia"
            className="font-display text-lg font-bold text-slate-900"
          >
            Comparar com o preço da farmácia
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Digite o valor cobrado pela farmácia para verificar instantaneamente se está dentro do
            teto legal (PMC) definido pela CMED. O cálculo é feito apenas no seu navegador.
          </p>
        </div>
      </div>

      {!hasValidPmc ? (
        <div className="mt-5 p-4 bg-slate-50 border border-slate-200 rounded-md text-sm text-slate-700">
          Este registro não possui Preço Máximo ao Consumidor (PMC) informado na lista CMED atual,
          portanto a comparação automática não está disponível para este item.
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <div className="max-w-sm">
            <label
              htmlFor="input-preco-farmacia"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Preço cobrado na farmácia (R$)
            </label>
            <div className="relative">
              <span
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-mono font-semibold text-slate-500 pointer-events-none"
                aria-hidden="true"
              >
                R$
              </span>
              <input
                id="input-preco-farmacia"
                type="text"
                inputMode="decimal"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                placeholder={pmc !== null ? pmc.toFixed(2).replace('.', ',') : '0,00'}
                aria-describedby="ajuda-preco-farmacia"
                className="w-full h-11 pl-11 pr-10 font-mono tabular-nums text-base text-slate-900 bg-white border border-slate-300 rounded-md placeholder:text-slate-400 focus:border-blue-700 focus:ring-2 focus:ring-blue-100 focus:outline-none"
              />
              {priceInput && (
                <button
                  type="button"
                  onClick={() => setPriceInput('')}
                  aria-label="Limpar valor digitado"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <p id="ajuda-preco-farmacia" className="text-xs text-slate-500 mt-1.5 tabular-nums">
              Teto oficial CMED para {nomeComercial}:{' '}
              <strong className="font-mono text-slate-700">{formatCurrency(pmc)}</strong>
              {pf !== null && (
                <>
                  {' · '}Preço Fábrica:{' '}
                  <span className="font-mono text-slate-700">{formatCurrency(pf)}</span>
                </>
              )}
            </p>
          </div>

          {priceInput.trim() !== '' && !hasComparison && (
            <p role="status" className="text-xs text-amber-800 font-medium">
              Informe um valor numérico maior que zero (ex.: 24,90).
            </p>
          )}

          {hasComparison && status && parsedValue !== null && pmc !== null && (
            <div
              role="status"
              aria-live="polite"
              className={`p-5 rounded-md border ${
                status === 'above'
                  ? 'bg-red-50 border-red-300 text-red-950'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-950'
              }`}
            >
              <div className="flex items-start gap-3">
                {status === 'above' ? (
                  <AlertOctagon
                    className="w-5 h-5 text-red-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                )}
                <div className="space-y-1.5 min-w-0 flex-1">
                  <h3 className="font-display text-base font-bold">
                    {status === 'above'
                      ? 'Valor acima do teto legal permitido pela CMED/ANVISA'
                      : status === 'equal'
                      ? 'Valor no limite exato do teto legal (PMC)'
                      : 'Valor abaixo do teto legal permitido (PMC)'}
                  </h3>

                  {status === 'above' ? (
                    <p className="text-sm leading-relaxed">
                      O preço informado ({' '}
                      <strong className="font-mono tabular-nums">{formatCurrency(parsedValue)}</strong>
                      ) ultrapassa o Preço Máximo ao Consumidor (
                      <span className="font-mono tabular-nums">{formatCurrency(pmc)}</span>) em{' '}
                      <strong className="font-mono tabular-nums">
                        {formatCurrency(Math.abs(diffReais))} (+{formatPercent(diffPercent)})
                      </strong>
                      . Farmácias e drogarias não podem cobrar acima do PMC oficial. Em caso de
                      cobrança abusiva, o cidadão pode registrar denúncia junto ao Procon ou à
                      ANVISA/CMED.
                    </p>
                  ) : status === 'equal' ? (
                    <p className="text-sm leading-relaxed">
                      O preço informado (
                      <strong className="font-mono tabular-nums">{formatCurrency(parsedValue)}</strong>
                      ) corresponde exatamente ao teto máximo permitido pela CMED (
                      <span className="font-mono tabular-nums">{formatCurrency(pmc)}</span>), sem
                      desconto adicional sobre o teto.
                    </p>
                  ) : (
                    <p className="text-sm leading-relaxed">
                      O preço informado (
                      <strong className="font-mono tabular-nums">{formatCurrency(parsedValue)}</strong>
                      ) está{' '}
                      <strong className="font-mono tabular-nums">
                        {formatCurrency(Math.abs(diffReais))} abaixo do PMC (
                        {formatPercent(diffPercent)} menor que o teto legal)
                      </strong>
                      . Valor dentro do limite regulamentado pela CMED.
                    </p>
                  )}

                  {/* Comparative Bar Gauge */}
                  <div className="pt-3">
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums mb-1.5">
                      <span>Farmácia: {formatCurrency(parsedValue)}</span>
                      <span>Teto PMC: {formatCurrency(pmc)}</span>
                    </div>
                    <div className="relative h-3 bg-white/80 border border-slate-300/80 rounded-sm overflow-visible">
                      <div
                        className={`h-full rounded-sm transition-all duration-150 ${
                          status === 'above' ? 'bg-red-600' : 'bg-emerald-600'
                        }`}
                        style={{ width: `${pharmacyBarPercent}%` }}
                      />
                      <div
                        className="absolute -top-1 -bottom-1 w-0.5 bg-slate-900"
                        style={{ left: `${pmcMarkerPercent}%` }}
                        title={`Teto PMC: ${formatCurrency(pmc)}`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
