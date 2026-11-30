import { Lock } from 'lucide-react';

interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-50 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <p className="text-sm font-semibold text-slate-900">Simsi Simon</p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            © {year} Simsi Simon · B.Tech – Information Technology, KRCE
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
          <a href="#home" className="hover:text-slate-900 transition-colors">
            Home
          </a>
          <a href="#about" className="hover:text-slate-900 transition-colors">
            About
          </a>
          <a href="#skills" className="hover:text-slate-900 transition-colors">
            Skills
          </a>
          <a href="#projects" className="hover:text-slate-900 transition-colors">
            Projects
          </a>
          <a href="#swoc" className="hover:text-slate-900 transition-colors">
            SWOC
          </a>
          <a href="#contact" className="hover:text-slate-900 transition-colors">
            Contact
          </a>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 text-slate-700 hover:text-blue-600 transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            Admin Portal
          </button>
        </div>
      </div>
    </footer>
  );
}
