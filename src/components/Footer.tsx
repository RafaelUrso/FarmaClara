import { formatDateBR } from '../utils/search';

interface FooterProps {
  latestPriceListDate: string | null;
  onOpenSobreDados: () => void;
}

export function Footer({ latestPriceListDate, onOpenSobreDados }: FooterProps) {
  const formattedDate = latestPriceListDate ? formatDateBR(latestPriceListDate) : '09/11/2026';

  return (
    <footer
      id="rodape-fontes"
      className="mt-auto bg-white border-t border-slate-200 text-slate-800"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs sm:text-sm">
        <div className="space-y-1.5">
          <p className="font-semibold text-slate-900 tabular-nums">
            Fonte: ANVISA / CMED, atualizado em {formattedDate}.
          </p>
          <p className="text-slate-700 font-medium">
            Informativo. Não substitui atendimento de saúde. Emergência: SAMU 192.
          </p>
          <p className="text-slate-700">
            Consulte um médico ou farmacêutico antes de trocar um medicamento.
          </p>
        </div>

        <div className="md:text-right shrink-0">
          <button
            type="button"
            onClick={onOpenSobreDados}
            className="text-xs sm:text-sm font-semibold text-blue-800 hover:text-blue-950 hover:underline transition-colors cursor-pointer"
          >
            Sobre os dados e privacidade (LGPD)
          </button>
        </div>
      </div>
    </footer>
  );
}
