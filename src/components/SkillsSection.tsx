import { Braces, Code2, Coffee, FileCode2, Palette, Server, Terminal } from 'lucide-react';
import type { SkillEntry } from '../types/portfolio';

interface SkillsSectionProps {
  skills: SkillEntry[];
  onOpenAdmin: () => void;
}

function getSkillIcon(name: string) {
  const key = name.trim().toLowerCase();
  if (key === 'c') return Terminal;
  if (key === 'java') return Coffee;
  if (key === 'html') return FileCode2;
  if (key === 'css') return Palette;
  if (key === 'javascript' || key === 'js') return Braces;
  if (key === 'php') return Server;
  return Code2;
}

export function SkillsSection({ skills, onOpenAdmin }: SkillsSectionProps) {
  return (
    <section id="skills" className="bg-white">
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-600 tracking-wide">Technical Skills</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Core Foundations & Technologies I Am Learning
            </h2>
            <p className="mt-3 text-base text-slate-600">
              An honest overview of programming languages and web fundamentals I work with and
              technologies I am actively practicing.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors whitespace-nowrap self-start md:self-auto cursor-pointer"
          >
            Edit Skills in Admin
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {skills.map((skill) => {
            const Icon = getSkillIcon(skill.name);
            return (
              <div
                key={skill.id}
                className="bg-white border border-slate-200 rounded-xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {skill.category}
                    <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                    <span className="text-blue-600">{skill.level}</span>
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold text-slate-900">{skill.name}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{skill.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
