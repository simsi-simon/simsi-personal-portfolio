import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminDashboard } from './components/AdminDashboard';
import { ContactAndResumeSection } from './components/ContactAndResumeSection';
import { CredentialsSection } from './components/CredentialsSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { SkillsSection } from './components/SkillsSection';
import { SwocSection } from './components/SwocSection';
import { fetchPortfolioBootstrap, getResumeDownloadUrl } from './lib/api';
import type { PortfolioContent, ProjectItem, ResumeStatus } from './types/portfolio';

const INITIAL_CONTENT: PortfolioContent = {
  aboutBio:
    "I am Simsi Simon, an undergraduate student pursuing B.Tech – Information Technology at KRCE. I have a strong interest in technology, programming, structured problem-solving, and continuous learning. I am building my foundation across core languages and web development as I work toward becoming a dependable IT professional and full-stack developer.",
  careerObjective:
    'To start my career in an entry-level IT or full-stack development internship where I can apply my core programming knowledge, strengthen my practical engineering skills through real-world teamwork, and continue learning modern web and database technologies.',
  profileImageUrl: '/src/assets/images/simsi_profile_visual_1795931339529.jpg',
  education: {
    institution: 'KRCE',
    degree: 'B.Tech – Information Technology',
    period: 'Currently Pursuing',
    status: 'Undergraduate Student',
    highlights:
      'Focused on foundational programming, web development fundamentals, database concepts, and structured problem-solving.',
  },
  socialLinks: {
    email: 'ssinisimon71@gmail.com',
    github: 'https://github.com',
    linkedin: 'https://www.linkedin.com',
  },
  skills: [],
  swocAnalysis: {
    strengths: [],
    weaknesses: [],
    opportunities: [],
    challenges: [],
  },
  internships: [],
  certifications: [],
  achievements: [],
  workshops: [],
};

export default function App() {
  const [view, setView] = useState<'portfolio' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'portfolio'
  );
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [content, setContent] = useState<PortfolioContent>(INITIAL_CONTENT);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [resume, setResume] = useState<ResumeStatus>({ available: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPortfolioBootstrap();
      setContent(data.content);
      setProjects(data.projects);
      setResume(data.resume);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load portfolio data from server.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setView('admin');
      } else if (view === 'admin' && window.location.hash !== '#admin') {
        setView('portfolio');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [view]);

  const openAdmin = () => {
    window.location.hash = 'admin';
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const exitAdmin = () => {
    if (window.location.hash === '#admin') {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setView('portfolio');
  };

  const handleHeaderDownloadResume = () => {
    if (resume.available) {
      const anchor = document.createElement('a');
      anchor.href = getResumeDownloadUrl();
      anchor.download = resume.filename || 'Simsi_Resume.pdf';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      return;
    }
    const resumeEl = document.getElementById('resume');
    if (resumeEl) {
      resumeEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (view === 'admin') {
    return (
      <AdminDashboard
        token={adminToken}
        onSetToken={setAdminToken}
        projects={projects}
        content={content}
        resume={resume}
        onRefreshPortfolio={loadPortfolio}
        onExitAdmin={exitAdmin}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar onDownloadResume={handleHeaderDownloadResume} onOpenAdmin={openAdmin} />

      <main className="flex-1">
        <HeroSection
          profileImageUrl={content.profileImageUrl}
          careerObjective={content.careerObjective}
        />

        <AboutSection
          aboutBio={content.aboutBio}
          careerObjective={content.careerObjective}
          education={content.education}
        />

        <SkillsSection skills={content.skills} onOpenAdmin={openAdmin} />

        <ProjectsSection
          projects={projects}
          loading={loading}
          error={error}
          onRetry={loadPortfolio}
          onOpenAdmin={openAdmin}
        />

        <CredentialsSection
          internships={content.internships}
          certifications={content.certifications}
          achievements={content.achievements}
          workshops={content.workshops}
          onOpenAdmin={openAdmin}
        />

        <SwocSection swoc={content.swocAnalysis} onOpenAdmin={openAdmin} />

        <ContactAndResumeSection
          resume={resume}
          socialLinks={content.socialLinks}
          onOpenAdmin={openAdmin}
        />
      </main>

      <Footer onOpenAdmin={openAdmin} />
    </div>
  );
}
