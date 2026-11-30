import type { Medicamento, SearchMatch, TipoMedicamento } from '../types/medication';

/**
 * Normalizes strings by removing accents/diacritics, lowercasing,
 * and collapsing extra whitespace.
 */
export function normalizeText(value: string | null | undefined): string {
  if (!value) return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Computes optimal string alignment (Damerau-Levenshtein) distance between two strings.
 * Handles character substitutions, insertions, deletions, and adjacent transpositions
 * (e.g., "losartna" -> "losartana", "omeprasol" -> "omeprazol").
 */
export function damerauLevenshtein(a: string, b: string): number {
  const lenA = a.length;
  const lenB = b.length;

  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;
  if (a === b) return 0;

  const matrix: number[][] = Array.from({ length: lenA + 1 }, () =>
    new Array<number>(lenB + 1).fill(0)
  );

  for (let i = 0; i <= lenA; i++) matrix[i][0] = i;
  for (let j = 0; j <= lenB; j++) matrix[0][j] = j;

  for (let i = 1; i <= lenA; i++) {
    for (let j = 1; j <= lenB; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let cell = Math.min(
        matrix[i - 1][j] + 1, // deletion
        matrix[i][j - 1] + 1, // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );

      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        cell = Math.min(cell, matrix[i - 2][j - 2] + 1); // transposition
      }

      matrix[i][j] = cell;
    }
  }

  return matrix[lenA][lenB];
}

function maxAllowedDistance(tokenLength: number): number {
  if (tokenLength <= 2) return 0;
  if (tokenLength <= 5) return 1;
  if (tokenLength <= 9) return 2;
  return 3;
}

/**
 * Pre-computes normalized searchable fields once per catalog item
 * so live autocomplete and search stay well under 10ms.
 */
export function prepareSearchFields(
  nomeComercial: string,
  principioAtivo: string,
  principioAtivoNorm?: string | null
): { _nomeNorm: string; _principioNorm: string; _tokens: string[] } {
  const _nomeNorm = normalizeText(nomeComercial);
  const _principioNorm = normalizeText(principioAtivoNorm || principioAtivo);
  const tokenSet = new Set<string>();

  for (const part of _nomeNorm.split(' ')) {
    if (part.length >= 2) tokenSet.add(part);
  }
  for (const part of _principioNorm.split(' ')) {
    if (part.length >= 2) tokenSet.add(part);
  }

  return {
    _nomeNorm,
    _principioNorm,
    _tokens: Array.from(tokenSet),
  };
}

/**
 * Evaluates how closely a single query token matches a medication's tokens.
 * Returns { matched, score, approximate }.
 */
function matchToken(
  queryToken: string,
  med: Medicamento
): { matched: boolean; score: number; approximate: boolean } {
  // Direct prefix or substring match on full normalized fields
  if (med._nomeNorm.startsWith(queryToken)) {
    return { matched: true, score: 100, approximate: false };
  }
  if (med._principioNorm.startsWith(queryToken)) {
    return { matched: true, score: 95, approximate: false };
  }
  if (med._nomeNorm.includes(queryToken)) {
    return { matched: true, score: 85, approximate: false };
  }
  if (med._principioNorm.includes(queryToken)) {
    return { matched: true, score: 80, approximate: false };
  }

  const maxDist = maxAllowedDistance(queryToken.length);
  if (maxDist === 0) {
    return { matched: false, score: 0, approximate: false };
  }

  let bestDistance = Infinity;
  for (const targetToken of med._tokens) {
    // Compare against the full token
    if (Math.abs(targetToken.length - queryToken.length) <= maxDist + 1) {
      const dist = damerauLevenshtein(queryToken, targetToken);
      if (dist < bestDistance) bestDistance = dist;
    }

    // Also compare against a prefix of targetToken for partial typing with typos
    // e.g. "losartn" (7 chars) vs "losartana" (prefix "losarta" / "losartan")
    if (targetToken.length > queryToken.length && queryToken.length >= 4) {
      const sliceLen = Math.min(targetToken.length, queryToken.length + 1);
      const prefixA = targetToken.slice(0, queryToken.length);
      const prefixB = targetToken.slice(0, sliceLen);
      const distA = damerauLevenshtein(queryToken, prefixA);
      const distB = damerauLevenshtein(queryToken, prefixB);
      const minPrefixDist = Math.min(distA, distB);
      if (minPrefixDist < bestDistance) bestDistance = minPrefixDist;
    }

    if (bestDistance === 1) break;
  }

  if (bestDistance <= maxDist) {
    const score = Math.max(30, 72 - bestDistance * 16);
    return { matched: true, score, approximate: true };
  }

  return { matched: false, score: 0, approximate: false };
}

/**
 * Performs typo-tolerant search across nome_comercial and principio_ativo,
 * optionally filtered by tipo.
 */
export function searchMedicamentos(
  catalog: Medicamento[],
  rawQuery: string,
  tipoFilter: TipoMedicamento | 'Todos' = 'Todos'
): SearchMatch[] {
  const filteredByType =
    tipoFilter === 'Todos'
      ? catalog
      : catalog.filter((item) => item.tipo === tipoFilter);

  const normalizedQuery = normalizeText(rawQuery);
  if (!normalizedQuery) {
    return filteredByType
      .slice()
      .sort((a, b) => a.nome_comercial.localeCompare(b.nome_comercial, 'pt-BR'))
      .map((medicamento) => ({
        medicamento,
        score: 100,
        isApproximate: false,
      }));
  }

  const queryTokens = normalizedQuery.split(' ').filter(Boolean);
  const matches: SearchMatch[] = [];

  for (const med of filteredByType) {
    // Check full-phrase exact / prefix / substring matches first
    if (med._nomeNorm === normalizedQuery || med._principioNorm === normalizedQuery) {
      matches.push({ medicamento: med, score: 200, isApproximate: false });
      continue;
    }

    if (med._nomeNorm.startsWith(normalizedQuery)) {
      matches.push({ medicamento: med, score: 180, isApproximate: false });
      continue;
    }

    if (med._principioNorm.startsWith(normalizedQuery)) {
      matches.push({ medicamento: med, score: 170, isApproximate: false });
      continue;
    }

    if (med._nomeNorm.includes(normalizedQuery) || med._principioNorm.includes(normalizedQuery)) {
      matches.push({ medicamento: med, score: 150, isApproximate: false });
      continue;
    }

    // Token-level evaluation (supports multi-word & typo tolerance)
    let totalScore = 0;
    let allTokensMatched = true;
    let anyApproximate = false;

    for (const qToken of queryTokens) {
      const result = matchToken(qToken, med);
      if (!result.matched) {
        allTokensMatched = false;
        break;
      }
      totalScore += result.score;
      if (result.approximate) anyApproximate = true;
    }

    if (allTokensMatched) {
      matches.push({
        medicamento: med,
        score: totalScore / queryTokens.length,
        isApproximate: anyApproximate,
      });
    }
  }

  return matches.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const priceA = a.medicamento.preco?.preco_maximo_consumidor ?? Number.MAX_SAFE_INTEGER;
    const priceB = b.medicamento.preco?.preco_maximo_consumidor ?? Number.MAX_SAFE_INTEGER;
    if (priceA !== priceB) return priceA - priceB;
    return a.medicamento.nome_comercial.localeCompare(b.medicamento.nome_comercial, 'pt-BR');
  });
}

export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 'Não informado';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(Math.abs(value)) + '%';
}

export function formatDateBR(dateStr: string | null | undefined): string {
  if (!dateStr) return 'Data não informada';
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return `${day}/${month}/${year}`;
  }
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('pt-BR').format(parsed);
}

export function formatCNPJ(cnpj: string | null | undefined): string {
  if (!cnpj) return 'Não informado';
  const digits = cnpj.replace(/\D/g, '');
  if (digits.length !== 14) return cnpj;
  return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

export function parsePriceInput(raw: string): number | null {
  const cleaned = raw
    .replace(/R\$/gi, '')
    .replace(/\s+/g, '')
    .trim();

  if (!cleaned) return null;

  // Handle Brazilian format "1.234,56" vs standard "1234.56"
  let normalized = cleaned;
  if (cleaned.includes(',') && cleaned.includes('.')) {
    normalized = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (cleaned.includes(',')) {
    normalized = cleaned.replace(',', '.');
  }

  const parsed = Number(normalized);
  if (Number.isNaN(parsed) || !Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}
