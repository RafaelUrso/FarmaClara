import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Trash2,
  Lock,
} from 'lucide-react';
import type { DuplicidadeGrupo, Medicamento } from '../types/medication';
import { formatCurrency } from '../utils/search';
import { TipoBadge } from './TypeAndStatusLabels';

interface VerificationViewProps {
  checklist: Medicamento[];
  duplicidades: DuplicidadeGrupo[];
  onBack: () => void;
  onSelectMedication: (med: Medicamento) => void;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
}

export function VerificationView({
  checklist,
  duplicidades,
  onBack,
  onSelectMedication,
  onRemoveItem,
  onClearAll,
}: VerificationViewProps) {
  const duplicatedNorms = new Set(duplicidades.map((d) => d.principio_ativo_norm));

  return (
    <section aria-labelledby="titulo-lista-verificacao" className="space-y-6">
      {/* Top Bar Action */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-800 hover:text-blue-950 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Voltar para a consulta</span>
        </button>

        {checklist.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Limpar toda a lista</span>
          </button>
        )}
      </div>

      {/* Intro Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1
              id="titulo-lista-verificacao"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
            >
              Verificador de Duplicidade de Princípio Ativo
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Adicione medicamentos de referência, genéricos ou similares à sua lista para verificar
              automaticamente se existem dois ou mais itens contendo a mesma substância ativa.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded px-3 py-2 shrink-0 self-start">
            <Lock className="w-3.5 h-3.5 text-blue-800 shrink-0" aria-hidden="true" />
            <span>Armazenado apenas neste navegador (sem envio ao servidor)</span>
          </div>
        </div>
      </div>

      {/* Duplication Alert Section */}
      {duplicidades.length > 0 ? (
        <div
          role="alert"
          className="bg-red-50 border border-red-300 rounded-lg p-6 space-y-4 text-red-950"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold text-red-950">
                Alerta de Risco de Duplicidade Detectado
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-red-900">
                Foram identificados medicamentos diferentes na sua lista que possuem o{' '}
                <strong>mesmo princípio ativo</strong>. O uso simultâneo de medicamentos com a mesma
                substância pode causar duplicidade terapêutica acidental. Consulte um médico ou
                farmacêutico antes de utilizar ou substituir qualquer medicamento.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {duplicidades.map((grupo) => (
              <div
                key={grupo.principio_ativo_norm}
                className="bg-white border border-red-200 rounded-md p-4"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="font-display text-sm font-bold text-red-900">
                    Substância repetida: {grupo.principio_ativo_label}
                  </h3>
                  <span className="text-xs font-mono tabular-nums font-semibold text-red-800">
                    {grupo.medicamentos.length} medicamentos na lista
                  </span>
                </div>
                <ul className="mt-2.5 divide-y divide-slate-100 text-sm">
                  {grupo.medicamentos.map((med) => (
                    <li
                      key={med.id}
                      className="py-2 flex items-center justify-between gap-3 flex-wrap"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-900">{med.nome_comercial}</span>
                        <TipoBadge tipo={med.tipo} />
                        <span className="text-xs text-slate-600">
                          {med.fabricante?.nome || 'Fabricante não informado'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectMedication(med)}
                        className="text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
                      >
                        Ver ficha
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : checklist.length >= 2 ? (
        <div
          role="status"
          className="bg-emerald-50 border border-emerald-300 rounded-lg p-5 flex items-start gap-3 text-emerald-950"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm">
            <h2 className="font-display font-bold text-emerald-950">
              Nenhuma duplicidade de princípio ativo detectada
            </h2>
            <p className="mt-0.5 text-emerald-900">
              Os {checklist.length} medicamentos atualmente na sua lista possuem princípios ativos
              distintos entre si. Mesmo assim, sempre valide sua lista completa com um médico ou
              farmacêutico.
            </p>
          </div>
        </div>
      ) : null}

      {/* Checklist Items */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-slate-900">
            Medicamentos na Lista de Verificação ({checklist.length})
          </h2>
        </div>

        {checklist.length === 0 ? (
          <div className="p-8 sm:p-12 text-center max-w-lg mx-auto">
            <div className="w-11 h-11 rounded-md bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center mx-auto mb-4">
              <ClipboardList className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Sua lista de verificação está vazia
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Pesquise medicamentos na tela principal e clique em &ldquo;Adicionar à Lista de
              Verificação&rdquo; para conferir se há repetição de princípio ativo.
            </p>
            <button
              type="button"
              onClick={onBack}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-800 rounded-md hover:bg-blue-900 transition-colors cursor-pointer"
            >
              Buscar medicamentos
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {checklist.map((med) => {
              const isDuplicated = duplicatedNorms.has(med.principio_ativo_norm);
              return (
                <li
                  key={med.id}
                  className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isDuplicated ? 'bg-red-50/40' : 'bg-white'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-base text-slate-900">
                        {med.nome_comercial}
                      </span>
                      <TipoBadge tipo={med.tipo} />
                      {isDuplicated && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold bg-red-100 text-red-900 border border-red-300 rounded-sm">
                          <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                          Princípio ativo duplicado
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-700 font-medium">{med.principio_ativo}</p>
                    <p className="text-xs text-slate-500">
                      {med.apresentacao}
                      <span aria-hidden="true"> · </span>
                      {med.fabricante?.nome || 'Fabricante não informado'}
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums text-slate-700">
                        PMC {formatCurrency(med.preco?.preco_maximo_consumidor)}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectMedication(med)}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded hover:bg-blue-100 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Abrir ficha</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(med.id)}
                      aria-label={`Remover ${med.nome_comercial} da Lista de Verificação`}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-red-50 hover:text-red-800 hover:border-red-300 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remover</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
