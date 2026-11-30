import { formatDateBR } from '../utils/search';

interface FooterProps {
  latestPriceListDate: string | null;
  totalCatalogCount: number;
}

export function Footer({ latestPriceListDate, totalCatalogCount }: FooterProps) {
  return (
    <footer
      id="rodape-fontes"
      className="mt-auto bg-white border-t border-slate-200 text-slate-600"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs sm:text-sm">
        <div className="space-y-1">
          <p className="font-semibold text-slate-900">
            FarmaClara · Consulta Pública de Medicamentos
          </p>
          <p className="text-slate-600">
            Fontes oficiais:{' '}
            <strong className="font-semibold text-slate-800">
              ANVISA (Agência Nacional de Vigilância Sanitária)
            </strong>{' '}
            e{' '}
            <strong className="font-semibold text-slate-800">
              CMED (Câmara de Regulação do Mercado de Medicamentos)
            </strong>
            .
          </p>
        </div>

        <div className="md:text-right space-y-1 shrink-0">
          <p className="text-slate-800 font-medium">
            Data oficial da lista de preços CMED:{' '}
            <span className="font-mono tabular-nums font-semibold text-blue-900">
              {latestPriceListDate ? formatDateBR(latestPriceListDate) : 'Aguardando carga'}
            </span>
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            Dados públicos de leitura · Nenhum dado pessoal é enviado ao servidor
            {totalCatalogCount > 0 ? ` · ${totalCatalogCount} registros carregados` : ''}
          </p>
        </div>
      </div>
    </footer>
  );
}
