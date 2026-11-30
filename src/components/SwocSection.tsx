import { Compass, ShieldAlert, TrendingUp, Zap } from 'lucide-react';
import type { SwocAnalysis } from '../types/portfolio';

interface SwocSectionProps {
  swoc: SwocAnalysis;
  onOpenAdmin: () => void;
}

export function SwocSection({ swoc, onOpenAdmin }: SwocSectionProps) {
  const quadrants = [
    {
      key: 'strengths',
      code: 'S',
      title: 'Strengths',
      subtitle: 'Internal capabilities & technical base',
      items: swoc.strengths,
      Icon: Zap,
    },
    {
      key: 'weaknesses',
      code: 'W',
      title: 'Weaknesses',
      subtitle: 'Areas actively being strengthened',
      items: swoc.weaknesses,
      Icon: ShieldAlert,
    },
    {
      key: 'opportunities',
      code: 'O',
      title: 'Opportunities',
      subtitle: 'Growth pathways & industry exposure',
      items: swoc.opportunities,
      Icon: TrendingUp,
    },
    {
      key: 'challenges',
      code: 'C',
      title: 'Challenges',
      subtitle: 'External hurdles & learning goals',
      items: swoc.challenges,
      Icon: Compass,
    },
  ] as const;

  return (
    <section id="swoc" className="bg-slate-50 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-600 tracking-wide">SWOC Analysis</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Strengths, Weaknesses, Opportunities & Challenges
            </h2>
            <p className="mt-3 text-base text-slate-600">
              A candid self-assessment reflecting current academic strengths, growth areas, and
              career direction as an aspiring IT professional.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors whitespace-nowrap self-start md:self-auto cursor-pointer"
          >
            Edit SWOC in Admin
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {quadrants.map(({ key, code, title, subtitle, items, Icon }) => (
            <div
              key={key}
              className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
                    <p className="text-xs text-slate-500">{subtitle}</p>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                  {code}
                </span>
              </div>

              {items.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No entries added yet. Update via the Admin Portal.
                </p>
              ) : (
                <ul className="mt-5 space-y-3">
                  {items.map((point, index) => (
                    <li
                      key={`${key}-${index}`}
                      className="flex items-start gap-3 text-sm text-slate-600 leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="font-mono text-xs font-medium text-blue-600 mt-0.5 tabular-nums shrink-0"
                      >
                        0{index + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
