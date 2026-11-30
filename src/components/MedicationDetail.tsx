import { useMemo } from 'react';
import { ArrowLeft, Plus, Check, Building2, FileText } from 'lucide-react';
import type { Medicamento } from '../types/medication';
import { formatCurrency, formatDateBR, formatCNPJ } from '../utils/search';
import { TipoBadge, SituacaoSelo } from './TypeAndStatusLabels';
import { PharmacyComparator } from './PharmacyComparator';
import { AlternativesList } from './AlternativesList';
import { HealthLiteracySection } from './HealthLiteracySection';

interface MedicationDetailProps {
  medication: Medicamento;
  catalog: Medicamento[];
  onBack: () => void;
  onSelectMedication: (med: Medicamento) => void;
  onToggleChecklist: (med: Medicamento) => void;
  checklistIds: Set<string>;
}

export function MedicationDetail({
  medication,
  catalog,
  onBack,
  onSelectMedication,
  onToggleChecklist,
  checklistIds,
}: MedicationDetailProps) {
  const inChecklist = checklistIds.has(medication.id);

  // Alternatives with identical principio_ativo_norm, sorted ascending by PMC
  const alternatives = useMemo(() => {
    return catalog
      .filter(
        (item) =>
          item.id !== medication.id &&
          item.principio_ativo_norm === medication.principio_ativo_norm
      )
      .sort((a, b) => {
        const pmcA = a.preco?.preco_maximo_consumidor ?? Number.MAX_SAFE_INTEGER;
        const pmcB = b.preco?.preco_maximo_consumidor ?? Number.MAX_SAFE_INTEGER;
        if (pmcA !== pmcB) return pmcA - pmcB;
        return a.nome_comercial.localeCompare(b.nome_comercial, 'pt-BR');
      });
  }, [catalog, medication]);

  return (
    <article aria-labelledby="titulo-ficha-medicamento" className="space-y-6">
      {/* Breadcrumb & Back Action */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-800 hover:text-blue-950 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Voltar para a consulta</span>
        </button>

        <nav aria-label="Caminho da página" className="text-xs text-slate-500">
          <span>Consulta</span>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <span className="text-slate-700 font-medium">{medication.nome_comercial}</span>
        </nav>
      </div>

      {/* Primary Medication Sheet Header & Official CMED Pricing */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-slate-200">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="space-y-3 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <TipoBadge tipo={medication.tipo} />
                <SituacaoSelo situacao={medication.situacao_registro} />
              </div>

              <div>
                <h1
                  id="titulo-ficha-medicamento"
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance"
                >
                  {medication.nome_comercial}
                </h1>
                <p className="mt-1.5 text-base sm:text-lg font-medium text-blue-900">
                  Princípio ativo: {medication.principio_ativo}
                </p>
              </div>

              <p className="text-sm text-slate-600">{medication.apresentacao}</p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onToggleChecklist(medication)}
                  aria-pressed={inChecklist}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-md border transition-colors cursor-pointer ${
                    inChecklist
                      ? 'bg-blue-50 text-blue-900 border-blue-300 hover:bg-blue-100'
                      : 'bg-blue-800 text-white border-blue-800 hover:bg-blue-900'
                  }`}
                >
                  {inChecklist ? (
                    <>
                      <Check className="w-4 h-4 text-blue-800" aria-hidden="true" />
                      <span>Na Lista de Verificação (clique para remover)</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Adicionar à Lista de Verificação</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Official CMED Price Panel */}
            <div className="lg:w-80 shrink-0 bg-slate-50 border border-slate-200 rounded-md p-5 space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-600">
                  Preço Máximo ao Consumidor (PMC)
                </p>
                <p className="mt-1 font-mono tabular-nums text-3xl font-bold text-blue-950">
                  {formatCurrency(medication.preco?.preco_maximo_consumidor)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Teto legal permitido para venda ao consumidor em farmácias e drogarias.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-slate-600">Preço Fábrica (PF)</span>
                <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                  {formatCurrency(medication.preco?.preco_fabrica)}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-4 text-xs text-slate-600">
                <span>Data oficial da lista CMED</span>
                <span className="font-mono tabular-nums font-medium text-slate-800">
                  {formatDateBR(medication.preco?.data_lista)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Structured Regulatory Definition List (ANVISA Metadata) */}
        <div className="p-6 sm:p-8">
          <h2 className="font-display text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-800" aria-hidden="true" />
            <span>Dados do registro sanitário (ANVISA)</span>
          </h2>

          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5 text-sm">
            <div className="pb-4 border-b border-slate-100">
              <dt className="text-xs font-medium text-slate-500">Número de Registro ANVISA</dt>
              <dd className="mt-1 font-mono tabular-nums font-semibold text-slate-900">
                {medication.numero_registro}
              </dd>
            </div>

            <div className="pb-4 border-b border-slate-100">
              <dt className="text-xs font-medium text-slate-500">Situação do Registro</dt>
              <dd className="mt-1 font-semibold text-slate-900">{medication.situacao_registro}</dd>
            </div>

            <div className="pb-4 border-b border-slate-100">
              <dt className="text-xs font-medium text-slate-500">Classe Terapêutica</dt>
              <dd className="mt-1 text-slate-900">{medication.classe_terapeutica}</dd>
            </div>

            <div className="pb-4 border-b border-slate-100 sm:col-span-2 lg:col-span-1">
              <dt className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>Fabricante</span>
              </dt>
              <dd className="mt-1 text-slate-900 font-medium">
                {medication.fabricante?.nome || 'Não informado'}
              </dd>
              {medication.fabricante?.cnpj && (
                <dd className="mt-0.5 text-xs font-mono tabular-nums text-slate-500">
                  CNPJ: {formatCNPJ(medication.fabricante.cnpj)}
                </dd>
              )}
            </div>

            <div className="pb-4 border-b border-slate-100">
              <dt className="text-xs font-medium text-slate-500">Apresentação</dt>
              <dd className="mt-1 text-slate-900">{medication.apresentacao}</dd>
            </div>

            <div className="pb-4 border-b border-slate-100">
              <dt className="text-xs font-medium text-slate-500">Fonte e Atualização</dt>
              <dd className="mt-1 text-slate-900">{medication.fonte_dados}</dd>
              {medication.data_atualizacao && (
                <dd className="mt-0.5 text-xs font-mono tabular-nums text-slate-500">
                  Atualizado em {formatDateBR(medication.data_atualizacao)}
                </dd>
              )}
            </div>
          </dl>
        </div>
      </div>

      {/* Pharmacy Price Comparator (Client-side calculation) */}
      <PharmacyComparator
        medicationId={medication.id}
        pmc={medication.preco?.preco_maximo_consumidor ?? null}
        pf={medication.preco?.preco_fabrica ?? null}
        nomeComercial={medication.nome_comercial}
      />

      {/* Alternatives with same principio_ativo_norm sorted by lowest PMC */}
      <AlternativesList
        currentMedication={medication}
        alternatives={alternatives}
        onSelectMedication={onSelectMedication}
        onToggleChecklist={onToggleChecklist}
        checklistIds={checklistIds}
      />

      {/* Inline Health Literacy Block */}
      <HealthLiteracySection compact />
    </article>
  );
}
