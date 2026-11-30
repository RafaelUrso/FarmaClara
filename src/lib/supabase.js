import { createClient } from '@supabase/supabase-js';
import { prepareSearchFields, normalizeText } from '../utils/search';
import { buildLocalTestCatalog } from '../data/testCatalog';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

function pickLatestPrice(precosRaw) {
  if (!precosRaw) return null;
  const list = Array.isArray(precosRaw) ? precosRaw : [precosRaw];
  if (list.length === 0) return null;

  const sorted = list.slice().sort((a, b) => {
    const dateA = a?.data_lista ? String(a.data_lista) : '';
    const dateB = b?.data_lista ? String(b.data_lista) : '';
    return dateB.localeCompare(dateA);
  });

  const latest = sorted[0];
  return {
    id: latest.id,
    medicamento_id: latest.medicamento_id,
    preco_fabrica:
      latest.preco_fabrica !== null && latest.preco_fabrica !== undefined
        ? Number(latest.preco_fabrica)
        : null,
    preco_maximo_consumidor:
      latest.preco_maximo_consumidor !== null && latest.preco_maximo_consumidor !== undefined
        ? Number(latest.preco_maximo_consumidor)
        : null,
    data_lista: latest.data_lista || null,
    is_dados_teste: Boolean(latest.is_dados_teste),
  };
}

function normalizeFabricante(fabricanteRaw) {
  if (!fabricanteRaw) return null;
  const item = Array.isArray(fabricanteRaw) ? fabricanteRaw[0] : fabricanteRaw;
  if (!item) return null;
  return {
    id: item.id,
    nome: item.nome || 'Fabricante não informado',
    cnpj: item.cnpj || null,
  };
}

function normalizeTipo(tipoRaw) {
  const norm = normalizeText(tipoRaw);
  if (norm.includes('referencia')) return 'Referência';
  if (norm.includes('generico')) return 'Genérico';
  return 'Similar';
}

function extractLatestDate(items) {
  let latest = null;
  for (const item of items) {
    const d = item.preco?.data_lista;
    if (d && (!latest || String(d).localeCompare(String(latest)) > 0)) {
      latest = String(d);
    }
  }
  return latest;
}

/**
 * Fetches public medication registry and CMED ceiling price records from Supabase
 * using read-only SELECT joins across `medicamentos`, `fabricantes`, and `precos_cmed`.
 *
 * When VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not yet defined in `.env`,
 * loads the local test dataset with `is_dados_teste = true` so the interface
 * can be evaluated while clearly signaling test data mode.
 */
export async function fetchCatalogoMedicamentos() {
  if (!isSupabaseConfigured || !supabase) {
    const localItems = buildLocalTestCatalog();
    return {
      items: localItems,
      hasTestData: true,
      latestPriceListDate: extractLatestDate(localItems),
      sourceMode: 'local-test',
    };
  }

  const { data, error } = await supabase
    .from('medicamentos')
    .select(
      `
      id,
      nome_comercial,
      principio_ativo,
      principio_ativo_norm,
      tipo,
      numero_registro,
      situacao_registro,
      apresentacao,
      classe_terapeutica,
      fabricante_id,
      fonte_dados,
      data_atualizacao,
      is_dados_teste,
      fabricantes (
        id,
        nome,
        cnpj
      ),
      precos_cmed (
        id,
        medicamento_id,
        preco_fabrica,
        preco_maximo_consumidor,
        data_lista,
        is_dados_teste
      )
    `
    )
    .order('nome_comercial', { ascending: true });

  if (error) {
    throw new Error(
      `Não foi possível consultar a base de dados do Supabase: ${error.message}`
    );
  }

  const rows = Array.isArray(data) ? data : [];
  let hasTestData = false;

  const items = rows.map((row) => {
    const preco = pickLatestPrice(row.precos_cmed);
    const fabricante = normalizeFabricante(row.fabricantes);
    const isRowTest = Boolean(row.is_dados_teste) || Boolean(preco?.is_dados_teste);

    if (isRowTest) {
      hasTestData = true;
    }

    const principioNorm = row.principio_ativo_norm
      ? String(row.principio_ativo_norm)
      : normalizeText(row.principio_ativo);

    const searchFields = prepareSearchFields(
      row.nome_comercial || '',
      row.principio_ativo || '',
      principioNorm
    );

    return {
      id: String(row.id),
      nome_comercial: row.nome_comercial || 'Medicamento sem nome comercial',
      principio_ativo: row.principio_ativo || 'Princípio ativo não informado',
      principio_ativo_norm: principioNorm,
      tipo: normalizeTipo(row.tipo),
      numero_registro: row.numero_registro ? String(row.numero_registro) : 'Não informado',
      situacao_registro: row.situacao_registro || 'Situação não informada',
      apresentacao: row.apresentacao || 'Apresentação não informada',
      classe_terapeutica: row.classe_terapeutica || 'Não informada',
      fabricante_id: row.fabricante_id ?? null,
      fonte_dados: row.fonte_dados || 'ANVISA / CMED',
      data_atualizacao: row.data_atualizacao || null,
      is_dados_teste: isRowTest,
      fabricante,
      preco,
      ...searchFields,
    };
  });

  return {
    items,
    hasTestData,
    latestPriceListDate: extractLatestDate(items),
    sourceMode: 'supabase',
  };
}
