import { GraduationCap, Target } from 'lucide-react';
import type { EducationDetails } from '../types/portfolio';

interface AboutSectionProps {
  aboutBio: string;
  careerObjective: string;
  education: EducationDetails;
}

export function AboutSection({ aboutBio, careerObjective, education }: AboutSectionProps) {
  return (
    <section id="about" className="bg-slate-50 border-y border-slate-200">
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Personal Narrative */}
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-blue-600 tracking-wide">About Me</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Building a strong foundation in Information Technology
            </h2>
            <p className="mt-5 text-base text-slate-600 leading-relaxed whitespace-pre-line">
              {aboutBio}
            </p>

            <div className="mt-8 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Core Interests</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  Structured programming, responsive web interfaces, RESTful APIs, and database-backed applications.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Engineering Mindset</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  Writing readable code, validating inputs carefully, and learning practical full-stack architecture.
                </p>
              </div>
            </div>
          </div>

          {/* Education & Career Objective Panel */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2.5 text-slate-900">
                <GraduationCap className="w-5 h-5 text-blue-600 shrink-0" />
                <h3 className="text-base font-semibold">Education Details</h3>
              </div>

              <div className="mt-4 space-y-2">
                <p className="text-sm font-semibold text-slate-900">{education.degree}</p>
                <p className="text-sm text-slate-600">
                  {education.institution}
                  <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
                  <span>{education.period}</span>
                </p>
                <p className="text-xs font-medium text-blue-600">{education.status}</p>
                {education.highlights && (
                  <p className="pt-2 text-sm text-slate-600 leading-relaxed">
                    {education.highlights}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-6 border-t border-slate-200">
              <div className="flex items-center gap-2.5 text-slate-900">
                <Target className="w-5 h-5 text-blue-600 shrink-0" />
                <h3 className="text-base font-semibold">Career Objective</h3>
              </div>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                {careerObjective}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
