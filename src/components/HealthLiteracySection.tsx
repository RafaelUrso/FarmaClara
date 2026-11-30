import { BookOpen } from 'lucide-react';

interface HealthLiteracySectionProps {
  id?: string;
  compact?: boolean;
}

export function HealthLiteracySection({ id, compact = false }: HealthLiteracySectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-heading` : 'titulo-alfabetizacao-saude'}
      className="bg-white border border-slate-200 rounded-lg p-6"
    >
      <div className="flex items-start gap-3">
        <div
          className="w-9 h-9 rounded bg-blue-50 border border-blue-200 text-blue-800 flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <BookOpen className="w-4.5 h-4.5" />
        </div>
        <div>
          <h2
            id={id ? `${id}-heading` : 'titulo-alfabetizacao-saude'}
            className="font-display text-lg font-bold text-slate-900"
          >
            Entenda a diferença: Referência, Genérico e Similar
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Os três tipos são avaliados e registrados pela ANVISA quanto à qualidade, segurança e
            eficácia. Conheça o significado oficial de cada classificação antes de conversar com um
            profissional de saúde.
          </p>
        </div>
      </div>

      <div
        className={`mt-6 grid grid-cols-1 md:grid-cols-3 gap-6 ${
          compact ? 'pt-5 border-t border-slate-200' : 'pt-6 border-t border-slate-200'
        }`}
      >
        <div className="space-y-2">
          <h3 className="font-display text-sm font-bold text-blue-950">
            01. Medicamento de Referência
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Produto inovador registrado no órgão federal responsável pela vigilância sanitária
            (ANVISA), cuja eficácia, segurança e qualidade foram comprovadas cientificamente no
            momento do registro. Costuma ser comercializado com nome de marca.
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="font-display text-sm font-bold text-emerald-950">
            02. Medicamento Genérico
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Contém o mesmo princípio ativo, na mesma concentração e forma farmacêutica do medicamento
            de referência, tendo comprovado bioequivalência em testes exigidos pela ANVISA. É
            identificado pelo nome do princípio ativo e pela tarja amarela com a letra G.
          </p>
        </div>

        <div className="space-y-2">
          <h3 className="font-display text-sm font-bold text-slate-900">
            03. Medicamento Similar
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Possui o mesmo princípio ativo, concentração e via de administração do medicamento de
            referência, mas é comercializado sob nome comercial (marca própria). Pode ter diferenças
            em excipientes ou embalagem e também passa por critérios de qualidade da ANVISA.
          </p>
        </div>
      </div>

      <p className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
        Nota informativa: o FarmaClara apresenta apenas dados públicos de registro sanitário e teto
        de preço CMED, sem substituir bula oficial, prescrição médica ou orientação farmacêutica.
      </p>
    </section>
  );
}
