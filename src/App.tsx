import { useState, useEffect, useCallback, useMemo } from 'react';
import { fetchCatalogoMedicamentos } from './lib/supabase.js';
import type {
  DuplicidadeGrupo,
  Medicamento,
  TipoMedicamento,
} from './types/medication';
import { Header, type ActiveView } from './components/Header';
import { SafetyNotice } from './components/SafetyNotice';
import { SearchSection } from './components/SearchSection';
import { MedicationDetail } from './components/MedicationDetail';
import { VerificationView } from './components/VerificationView';
import { AboutDataView } from './components/AboutDataView';
import { HealthLiteracySection } from './components/HealthLiteracySection';
import { Footer } from './components/Footer';

const CHECKLIST_STORAGE_KEY = 'farmaclara_lista_verificacao_v1';

function readStoredChecklistIds(): string[] {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((id) => String(id));
  } catch {
    return [];
  }
}

export default function App() {
  const [catalog, setCatalog] = useState<Medicamento[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [hasTestData, setHasTestData] = useState<boolean>(false);
  const [sourceMode, setSourceMode] = useState<'supabase' | 'offline-fallback'>('supabase');
  const [latestPriceListDate, setLatestPriceListDate] = useState<string | null>(null);

  const [query, setQuery] = useState<string>('');
  const [tipoFilter, setTipoFilter] = useState<TipoMedicamento | 'Todos'>('Todos');
  const [activeView, setActiveView] = useState<ActiveView>('consulta');
  const [selectedMedicationId, setSelectedMedicationId] = useState<string | null>(null);

  const [checklistIdList, setChecklistIdList] = useState<string[]>(() =>
    readStoredChecklistIds()
  );

  const loadCatalog = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchCatalogoMedicamentos();
      setCatalog(result.items);
      setHasTestData(result.hasTestData);
      setLatestPriceListDate(result.latestPriceListDate);
      setSourceMode(result.sourceMode);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Erro inesperado ao consultar os dados públicos de medicamentos.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  // Persist Verification List strictly in localStorage (zero personal data sent to server)
  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checklistIdList));
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
  }, [checklistIdList]);

  const checklistIds = useMemo(() => new Set(checklistIdList), [checklistIdList]);

  const checklistItems = useMemo(() => {
    if (catalog.length === 0 || checklistIdList.length === 0) return [];
    const byId = new Map(catalog.map((item) => [item.id, item]));
    return checklistIdList
      .map((id) => byId.get(id))
      .filter((item): item is Medicamento => Boolean(item));
  }, [catalog, checklistIdList]);

  const duplicidades = useMemo<DuplicidadeGrupo[]>(() => {
    const groups = new Map<string, Medicamento[]>();
    for (const item of checklistItems) {
      const key = item.principio_ativo_norm;
      if (!key) continue;
      const existing = groups.get(key) || [];
      existing.push(item);
      groups.set(key, existing);
    }

    const detected: DuplicidadeGrupo[] = [];
    for (const [normKey, meds] of groups.entries()) {
      if (meds.length >= 2) {
        detected.push({
          principio_ativo_norm: normKey,
          principio_ativo_label: meds[0].principio_ativo,
          medicamentos: meds,
        });
      }
    }
    return detected;
  }, [checklistItems]);

  const selectedMedication = useMemo(() => {
    if (!selectedMedicationId) return null;
    return catalog.find((item) => item.id === selectedMedicationId) || null;
  }, [catalog, selectedMedicationId]);

  const handleToggleChecklist = useCallback((med: Medicamento) => {
    setChecklistIdList((prev) =>
      prev.includes(med.id) ? prev.filter((id) => id !== med.id) : [...prev, med.id]
    );
  }, []);

  const handleRemoveChecklistItem = useCallback((id: string) => {
    setChecklistIdList((prev) => prev.filter((item) => item !== id));
  }, []);

  const handleClearChecklist = useCallback(() => {
    setChecklistIdList([]);
  }, []);

  const handleSelectMedication = useCallback((med: Medicamento) => {
    setSelectedMedicationId(med.id);
    setActiveView('detalhe');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateConsulta = useCallback(() => {
    setActiveView('consulta');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenVerificador = useCallback(() => {
    setActiveView('verificador');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenSobreDados = useCallback(() => {
    setActiveView('sobre');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToTipos = useCallback(() => {
    setActiveView('consulta');
    window.setTimeout(() => {
      document.getElementById('alfabetizacao-saude')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-blue-900 focus:text-white focus:rounded"
      >
        Pular para o conteúdo principal
      </a>

      <Header
        activeView={activeView}
        onNavigateConsulta={handleNavigateConsulta}
        onOpenVerificador={handleOpenVerificador}
        onOpenSobreDados={handleOpenSobreDados}
        onJumpToTipos={handleJumpToTipos}
        checklistCount={checklistItems.length}
        duplicationCount={duplicidades.length}
      />

      <SafetyNotice
        hasTestData={hasTestData}
        sourceMode={sourceMode}
        latestPriceListDate={latestPriceListDate}
        isLoading={isLoading}
        duplicidades={duplicidades}
        onRetryConnection={loadCatalog}
        onOpenVerificador={handleOpenVerificador}
        hideDuplicationBanner={activeView === 'verificador'}
      />

      <main
        id="conteudo-principal"
        className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10"
      >
        {activeView === 'detalhe' && selectedMedication ? (
          <MedicationDetail
            medication={selectedMedication}
            catalog={catalog}
            onBack={handleNavigateConsulta}
            onSelectMedication={handleSelectMedication}
            onToggleChecklist={handleToggleChecklist}
            checklistIds={checklistIds}
          />
        ) : activeView === 'verificador' ? (
          <VerificationView
            checklist={checklistItems}
            duplicidades={duplicidades}
            onBack={handleNavigateConsulta}
            onSelectMedication={handleSelectMedication}
            onRemoveItem={handleRemoveChecklistItem}
            onClearAll={handleClearChecklist}
          />
        ) : activeView === 'sobre' ? (
          <AboutDataView
            latestPriceListDate={latestPriceListDate}
            sourceMode={sourceMode}
            totalCatalogCount={catalog.length}
            onBack={handleNavigateConsulta}
          />
        ) : (
          <div className="space-y-10">
            <SearchSection
              catalog={catalog}
              isLoading={isLoading}
              error={error}
              query={query}
              onQueryChange={setQuery}
              tipoFilter={tipoFilter}
              onTipoFilterChange={setTipoFilter}
              onSelectMedication={handleSelectMedication}
              onToggleChecklist={handleToggleChecklist}
              checklistIds={checklistIds}
              onRetry={loadCatalog}
            />

            <HealthLiteracySection id="alfabetizacao-saude" />
          </div>
        )}
      </main>

      <Footer
        latestPriceListDate={latestPriceListDate}
        onOpenSobreDados={handleOpenSobreDados}
      />
    </div>
  );
}
