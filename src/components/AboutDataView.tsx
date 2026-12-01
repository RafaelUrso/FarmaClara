import { ArrowLeft, Database, FileSpreadsheet, Info, Lock, Calendar } from 'lucide-react';
import { formatDateBR } from '../utils/search';

interface AboutDataViewProps {
  latestPriceListDate: string | null;
  sourceMode: 'supabase' | 'offline-fallback';
  totalCatalogCount: number;
  onBack: () => void;
}

export function AboutDataView({
  latestPriceListDate,
  sourceMode,
  totalCatalogCount,
  onBack,
}: AboutDataViewProps) {
  const formattedDate = latestPriceListDate ? formatDateBR(latestPriceListDate) : '09/11/2026';

  return (
    <section aria-labelledby="titulo-sobre-dados" className="space-y-6">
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
          <span className="text-slate-700 font-medium">Sobre os dados</span>
        </nav>
      </div>

      {/* Header Intro Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
        <p className="text-xs font-semibold text-blue-800 tracking-wide mb-2">
          Transparência, Metodologia e Privacidade
        </p>
        <h1
          id="titulo-sobre-dados"
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance"
        >
          Sobre os dados do FarmaClara
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
          Entenda a origem das informações públicas exibidas nesta plataforma, os critérios de
          tratamento da lista oficial de preços máximos da CMED/ANVISA, as limitações do escopo e
          as garantias de privacidade conforme a LGPD.
        </p>

        {/* Key Reference Strip */}
        <dl className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div>
            <dt className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-800" aria-hidden="true" />
              <span>Data de referência CMED</span>
            </dt>
            <dd className="mt-1 font-mono tabular-nums font-bold text-slate-900">
              {formattedDate}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5 text-blue-800" aria-hidden="true" />
              <span>Classificação da fonte</span>
            </dt>
            <dd className="mt-1 font-semibold text-slate-900">
              Nível C (CSV/XLS tratado)
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-blue-800" aria-hidden="true" />
              <span>Origem ativa nesta sessão</span>
            </dt>
            <dd className="mt-1 font-semibold text-slate-900 tabular-nums">
              {sourceMode === 'supabase'
                ? `Supabase PostgreSQL (${totalCatalogCount} itens)`
                : `Contingência offline (${totalCatalogCount} itens)`}
            </dd>
          </div>
        </dl>
      </div>

      {/* Structured Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Fontes e Classificação (Nível C) */}
        <article className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-blue-800 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              01. Fontes e Classificação (Nível C)
            </h2>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            As informações têm origem em duas bases públicas oficiais: a{' '}
            <strong className="font-semibold text-slate-900">
              Lista de Preços de Medicamentos CMED/ANVISA
            </strong>{' '}
            e as{' '}
            <strong className="font-semibold text-slate-900">
              Consultas de Registros Sanitários da ANVISA
            </strong>
            .
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            Essas bases são classificadas como <strong className="font-semibold text-slate-900">Nível C</strong>
            : dados abertos disponibilizados originalmente em planilhas e arquivos estruturados
            (CSV/XLS) que exigem higienização, normalização de princípios ativos e carga controlada
            em banco de dados relacional antes da consulta pelo cidadão.
          </p>
          <p className="text-xs font-mono tabular-nums text-slate-600 pt-2 border-t border-slate-100">
            Data de referência oficial: Lista CMED de {formattedDate}.
          </p>
        </article>

        {/* 2. Arquitetura de Dados */}
        <article className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-blue-800 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              02. Arquitetura de Dados e Contingência
            </h2>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            Os dados tratados são armazenados em um banco relacional{' '}
            <strong className="font-semibold text-slate-900">PostgreSQL hospedado no Supabase</strong>
            , estruturado em três tabelas relacionadas:{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-900">
              fabricantes
            </code>
            ,{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-900">
              medicamentos
            </code>{' '}
            e{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-900">
              precos_cmed
            </code>
            .
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            O acesso do navegador é estritamente limitado à leitura pública (
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-900">
              SELECT
            </code>{' '}
            via políticas RLS — Row Level Security). Em caso de indisponibilidade de rede ou
            ausência de credenciais, o sistema aciona automaticamente o plano de contingência
            offline a partir de{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-900">
              public/data/amostra.json
            </code>
            .
          </p>
        </article>

        {/* 3. Limitações Conhecidas */}
        <article className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <Info className="w-5 h-5 text-blue-800 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              03. Limitações Conhecidas
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed list-disc pl-5">
            <li>
              <strong className="font-semibold text-slate-900">Recorte curado:</strong> base
              composta por 15 apresentações comerciais padrão (5 princípios ativos de alto uso nas
              categorias Referência, Similar e Genérico).
            </li>
            <li>
              <strong className="font-semibold text-slate-900">Padronização de ICMS:</strong> o
              Preço Máximo ao Consumidor (PMC) exibido é padronizado à alíquota de 20% de ICMS a
              partir do{' '}
              <span className="font-mono text-xs text-slate-900">PF Sem Impostos</span> oficial da
              CMED, podendo variar conforme a alíquota estadual.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">Atualização periódica:</strong> não
              há consulta em tempo real diretamente aos portais da ANVISA por restrições técnicas de
              CORS; a base é atualizada por lotes validados.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">Fora do escopo:</strong> este sistema
              não disponibiliza bula completa, vendas online, consulta a estoque de farmácias nem
              recomendação de posologia ou dose.
            </li>
          </ul>
        </article>

        {/* 4. Privacidade (LGPD) */}
        <article className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-blue-800 shrink-0" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              04. Privacidade e Conformidade (LGPD)
            </h2>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            O FarmaClara adota privacidade por padrão: <strong className="font-semibold text-slate-900">nenhum dado pessoal</strong>{' '}
            (como nome, CPF, Cartão Nacional de Saúde/CNS ou prescrições) é coletado, trafegado ou
            gravado no servidor.
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            A plataforma não exige cadastro ou login e não utiliza cookies de rastreamento ou
            ferramentas de analytics de terceiros. A Lista de Verificação de duplicidade de
            princípio ativo e o comparador de preço da farmácia operam exclusivamente no navegador
            do usuário por meio de{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-900">
              localStorage
            </code>
            , podendo ser apagados a qualquer momento pelo próprio cidadão.
          </p>
        </article>
      </div>
    </section>
  );
}
