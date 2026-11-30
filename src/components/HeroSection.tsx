import { useState } from 'react';
import { ArrowRight, Mail, User } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroSectionProps {
  profileImageUrl: string;
  careerObjective: string;
}

export function HeroSection({ profileImageUrl, careerObjective }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="home" className="bg-white">
      <div className="max-w-6xl mx-auto px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Typographic Hierarchy */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <p className="text-xs font-medium tracking-wide text-slate-500">
              KRCE <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span> B.Tech – Information Technology
            </p>

            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-slate-900 leading-[1.08]">
              Hello, I'm Simsi Simon
            </h1>

            <p className="mt-4 text-lg sm:text-xl font-medium text-blue-600 leading-snug">
              Aspiring IT Professional and Full Stack Developer
            </p>

            <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-2xl">
              An Information Technology undergraduate at KRCE passionate about programming,
              problem-solving, and continuous learning while building practical web applications.
            </p>

            <p className="mt-3 text-sm text-slate-500 leading-relaxed max-w-2xl">
              <span className="font-semibold text-slate-700">Career Objective:</span>{' '}
              {careerObjective}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                View My Projects
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:border-blue-600 hover:text-blue-600 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Mail className="w-4 h-4" />
                Contact Me
              </a>
            </div>
          </motion.div>

          {/* Right Profile Visual Placeholder */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative h-full min-h-[340px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
              {profileImageUrl && !imgError ? (
                <img
                  src={profileImageUrl}
                  alt="Simsi Simon — B.Tech Information Technology portfolio portrait"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[340px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-50 via-white to-blue-50">
                  <div className="w-20 h-20 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-4">
                    <User className="w-9 h-9" />
                  </div>
                  <p className="text-base font-semibold text-slate-900">Simsi Simon</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Profile Image Placeholder — Update via Admin Portal
                  </p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/75 via-slate-900/35 to-transparent px-5 py-4">
                <p className="text-sm font-semibold text-white">Simsi Simon</p>
                <p className="text-xs text-slate-200 mt-0.5">
                  B.Tech – Information Technology · KRCE
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Summary Strip below Hero Split */}
        <div className="mt-14 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="text-xs font-medium text-slate-500 tabular-nums">01. Institution</p>
            <p className="mt-1.5 text-base font-semibold text-slate-900">KRCE</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 tabular-nums">02. Course</p>
            <p className="mt-1.5 text-base font-semibold text-slate-900">
              B.Tech – Information Technology
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 tabular-nums">03. Goal</p>
            <p className="mt-1.5 text-base font-semibold text-slate-900">
              IT & Full Stack Developer
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 tabular-nums">04. Status</p>
            <p className="mt-1.5 text-base font-semibold text-slate-900">
              Open to Internships
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
