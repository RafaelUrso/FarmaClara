export type TipoMedicamento = 'Referência' | 'Genérico' | 'Similar';

export interface Fabricante {
  id: string | number;
  nome: string;
  cnpj: string | null;
}

export interface PrecoCmed {
  id: string | number;
  medicamento_id: string | number;
  preco_fabrica: number | null;
  preco_maximo_consumidor: number | null;
  data_lista: string | null;
  is_dados_teste: boolean;
}

export interface Medicamento {
  id: string;
  nome_comercial: string;
  principio_ativo: string;
  principio_ativo_norm: string;
  tipo: TipoMedicamento;
  numero_registro: string;
  situacao_registro: string;
  apresentacao: string;
  classe_terapeutica: string;
  fabricante_id: string | number | null;
  fonte_dados: string;
  data_atualizacao: string | null;
  is_dados_teste: boolean;
  fabricante: Fabricante | null;
  preco: PrecoCmed | null;
  // Pre-computed normalized fields for sub-second client-side fuzzy search
  _nomeNorm: string;
  _principioNorm: string;
  _tokens: string[];
}

export interface SearchMatch {
  medicamento: Medicamento;
  score: number;
  isApproximate: boolean;
}

export interface DuplicidadeGrupo {
  principio_ativo_norm: string;
  principio_ativo_label: string;
  medicamentos: Medicamento[];
}

export interface CatalogLoadResult {
  items: Medicamento[];
  hasTestData: boolean;
  latestPriceListDate: string | null;
  sourceMode: 'supabase' | 'offline-fallback';
}
