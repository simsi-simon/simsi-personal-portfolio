import { Award, Briefcase, ExternalLink, FileBadge, Presentation } from 'lucide-react';
import { isSafeHttpUrl } from '../lib/api';
import type {
  AchievementEntry,
  CertificationEntry,
  InternshipEntry,
  WorkshopEntry,
} from '../types/portfolio';

interface CredentialsSectionProps {
  internships: InternshipEntry[];
  certifications: CertificationEntry[];
  achievements: AchievementEntry[];
  workshops: WorkshopEntry[];
  onOpenAdmin: () => void;
}

export function CredentialsSection({
  internships,
  certifications,
  achievements,
  workshops,
  onOpenAdmin,
}: CredentialsSectionProps) {
  return (
    <section id="credentials" className="bg-white">
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-600 tracking-wide">
              Experience & Credentials
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Internships, Certifications & Workshops
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Organized sections for practical experience, certifications, academic recognitions, and
              technical workshops. Unknown entries remain editable placeholders.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors whitespace-nowrap self-start md:self-auto cursor-pointer"
          >
            Edit Credentials in Admin
          </button>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 1. Internship Experience */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200">
              <Briefcase className="w-5 h-5 text-blue-600 shrink-0" />
              <h3 className="text-lg font-semibold text-slate-900">Internship Experience</h3>
            </div>

            <div className="mt-5 space-y-6">
              {internships.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No internship entries added yet. Add records from the Admin Portal.
                </p>
              ) : (
                internships.map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    <p className="text-xs font-medium text-slate-500 tabular-nums">
                      {item.organization}
                      <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                      <span>{item.duration}</span>
                      <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                      {item.status === 'offer' ? (
                        <span className="font-semibold text-blue-600">Internship Offer</span>
                      ) : item.status === 'completed' ? (
                        <span className="font-semibold text-emerald-700">Completed Internship</span>
                      ) : (
                        <span className="italic text-slate-400">Editable Placeholder</span>
                      )}
                    </p>
                    <h4 className="text-base font-semibold text-slate-900">{item.role}</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 2. Technical Certifications */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200">
              <FileBadge className="w-5 h-5 text-blue-600 shrink-0" />
              <h3 className="text-lg font-semibold text-slate-900">Technical Certifications</h3>
            </div>

            <div className="mt-5 space-y-6">
              {certifications.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No certifications added yet. Add verified certificates from the Admin Portal.
                </p>
              ) : (
                certifications.map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    <p className="text-xs font-medium text-slate-500 tabular-nums">
                      {item.issuer}
                      <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                      <span>{item.date}</span>
                      {item.isPlaceholder && (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                          <span className="italic text-slate-400">Placeholder</span>
                        </>
                      )}
                    </p>
                    <h4 className="text-base font-semibold text-slate-900">{item.title}</h4>
                    {isSafeHttpUrl(item.credentialUrl) && (
                      <a
                        href={item.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline pt-1"
                      >
                        Verify Credential
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 3. Achievements */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200">
              <Award className="w-5 h-5 text-blue-600 shrink-0" />
              <h3 className="text-lg font-semibold text-slate-900">Achievements</h3>
            </div>

            <div className="mt-5 space-y-6">
              {achievements.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No achievements added yet. Update this section via the Admin Portal.
                </p>
              ) : (
                achievements.map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    <p className="text-xs font-medium text-slate-500 tabular-nums">
                      {item.context}
                      <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                      <span>{item.date}</span>
                      {item.isPlaceholder && (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                          <span className="italic text-slate-400">Placeholder</span>
                        </>
                      )}
                    </p>
                    <h4 className="text-base font-semibold text-slate-900">{item.title}</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 4. Workshops */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200">
              <Presentation className="w-5 h-5 text-blue-600 shrink-0" />
              <h3 className="text-lg font-semibold text-slate-900">Workshops</h3>
            </div>

            <div className="mt-5 space-y-6">
              {workshops.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No workshop entries added yet. Update this section via the Admin Portal.
                </p>
              ) : (
                workshops.map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    <p className="text-xs font-medium text-slate-500 tabular-nums">
                      {item.organizer}
                      <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                      <span>{item.date}</span>
                      {item.isPlaceholder && (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                          <span className="italic text-slate-400">Placeholder</span>
                        </>
                      )}
                    </p>
                    <h4 className="text-base font-semibold text-slate-900">{item.title}</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.topics}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
