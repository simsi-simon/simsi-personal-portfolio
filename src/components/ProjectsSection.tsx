import { useEffect, useState } from 'react';
import { ExternalLink, FolderCode, Github, Maximize2, X } from 'lucide-react';
import { isSafeHttpUrl } from '../lib/api';
import type { ProjectItem } from '../types/portfolio';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpenAdmin: () => void;
}

function ProjectPreview({
  project,
  className = 'aspect-[4/3]',
}: {
  project: ProjectItem;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!project.previewImage || imgFailed) {
    return (
      <div
        className={`${className} w-full bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 flex flex-col items-center justify-center p-6 text-center border-b border-slate-200`}
      >
        <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-600 mb-3">
          <FolderCode className="w-6 h-6" />
        </div>
        <p className="text-xs font-medium text-slate-600 line-clamp-1 max-w-[220px]">
          {project.title}
        </p>
      </div>
    );
  }

  return (
    <div className={`${className} w-full overflow-hidden bg-slate-100 border-b border-slate-200`}>
      <img
        src={project.previewImage}
        alt={`${project.title} preview`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}

export function ProjectsSection({
  projects,
  loading,
  error,
  onRetry,
  onOpenAdmin,
}: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const categories = [
    'All',
    ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean))),
  ];

  const filteredProjects =
    selectedCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject]);

  return (
    <section id="projects" className="bg-slate-50 border-y border-slate-200">
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-600 tracking-wide">Projects</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Selected Builds & Coursework
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Loaded dynamically from the backend database. Sample placeholders can be edited or
              replaced anytime through the Admin Portal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Manage Projects in Admin
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        {categories.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="mt-8 inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-slate-100" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-28 bg-slate-100 rounded" />
                  <div className="h-5 w-3/4 bg-slate-200 rounded" />
                  <div className="h-4 w-full bg-slate-100 rounded" />
                  <div className="h-4 w-5/6 bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="mt-10 bg-white border border-red-200 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Retry Loading Projects
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredProjects.length === 0 && (
          <div className="mt-10 bg-white border border-slate-200 rounded-xl p-10 text-center">
            <p className="text-base font-semibold text-slate-900">No projects found</p>
            <p className="mt-1.5 text-sm text-slate-600">
              Add a new project from the Admin Portal to showcase it here.
            </p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="mt-5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Open Admin Portal
            </button>
          </div>
        )}

        {/* Project Cards Grid */}
        {!loading && !error && filteredProjects.length > 0 && (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => {
              const hasGithub = isSafeHttpUrl(project.githubUrl);
              const hasLive = isSafeHttpUrl(project.liveUrl);

              return (
                <article
                  key={project.id}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300"
                >
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    aria-label={`Inspect ${project.title}`}
                    className="relative text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    <ProjectPreview project={project} />
                    <span className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-white/90 border border-slate-200 flex items-center justify-center text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-4 h-4" />
                    </span>
                  </button>

                  <div className="p-6 flex-1 flex flex-col">
                    {/* Unboxed 1-line metadata */}
                    <p className="text-xs font-medium text-slate-500">
                      {project.category}
                      {project.isSample && (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                          <span className="text-slate-400">Editable Sample</span>
                        </>
                      )}
                      {project.featured && !project.isSample && (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                          <span className="text-blue-600">Featured</span>
                        </>
                      )}
                    </p>

                    <h3 className="mt-2 text-lg font-semibold text-slate-900 leading-snug">
                      {project.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                      {project.description}
                    </p>

                    {project.features && project.features.length > 0 && (
                      <ul className="mt-3 space-y-1 text-xs text-slate-500">
                        {project.features.slice(0, 3).map((feat, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span aria-hidden="true" className="text-blue-600 font-semibold">·</span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Unboxed tech stack list with typographic separators */}
                    <p className="mt-5 pt-4 border-t border-slate-100 font-mono text-xs text-slate-600">
                      {project.technologies.join(' · ')}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        {hasGithub ? (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 hover:text-blue-600 transition-colors whitespace-nowrap"
                          >
                            <Github className="w-3.5 h-3.5" />
                            GitHub
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">Repository pending</span>
                        )}

                        {hasLive && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors whitespace-nowrap"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Live Demo
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveProject(project)}
                        className="text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Detail Modal */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <ProjectPreview project={activeProject} className="aspect-[16/9]" />
              <button
                type="button"
                aria-label="Close project preview"
                onClick={() => setActiveProject(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 border border-slate-200 text-slate-800 flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <p className="text-xs font-medium text-slate-500">
                {activeProject.category}
                {activeProject.isSample && ' · Editable Sample Placeholder'}
              </p>
              <h3 id="project-modal-title" className="mt-2 text-2xl font-bold text-slate-900">
                {activeProject.title}
              </h3>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                {activeProject.description}
              </p>
              {activeProject.features && activeProject.features.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-slate-700">Key Features</p>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                    {activeProject.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span aria-hidden="true" className="text-blue-600 font-semibold">·</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="mt-5 pt-4 border-t border-slate-100 font-mono text-xs text-slate-700">
                Technologies: {activeProject.technologies.join(' · ')}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {isSafeHttpUrl(activeProject.githubUrl) && (
                    <a
                      href={activeProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Github className="w-4 h-4" />
                      View Repository
                    </a>
                  )}
                  {isSafeHttpUrl(activeProject.liveUrl) && (
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 border border-slate-300 rounded-lg hover:border-blue-600 hover:text-blue-600 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open Live Demo
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
