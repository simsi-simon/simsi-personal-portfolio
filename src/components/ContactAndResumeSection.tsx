import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  Github,
  Linkedin,
  Mail,
  Send,
} from 'lucide-react';
import { getResumeDownloadUrl, isSafeHttpUrl, submitContactMessage } from '../lib/api';
import type { ResumeStatus, SocialLinks } from '../types/portfolio';

interface ContactAndResumeSectionProps {
  resume: ResumeStatus;
  socialLinks: SocialLinks;
  onOpenAdmin: () => void;
}

function formatBytes(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ContactAndResumeSection({
  resume,
  socialLinks,
  onOpenAdmin,
}: ContactAndResumeSectionProps) {
  const [resumeNotice, setResumeNotice] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const handleResumeClick = () => {
    setResumeNotice(null);
    if (!resume.available) {
      setResumeNotice(
        'No resume PDF has been uploaded yet. Simsi Simon can upload an actual PDF resume anytime from the Admin Portal.'
      );
      return;
    }
    const anchor = document.createElement('a');
    anchor.href = getResumeDownloadUrl();
    anchor.download = resume.filename || 'Simsi_Simon_Resume.pdf';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (trimmedSubject.length < 3) {
      setFormError('Please enter a subject (at least 3 characters).');
      return;
    }
    if (trimmedMessage.length < 10) {
      setFormError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitContactMessage({
        fullName: trimmedName,
        email: trimmedEmail,
        subject: trimmedSubject,
        message: trimmedMessage,
      });
      setFormSuccess(res.message);
      setFullName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Resume Section */}
      <section id="resume" className="bg-slate-50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-14">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="flex items-center gap-2.5 text-blue-600">
                <FileText className="w-5 h-5 shrink-0" />
                <span className="text-xs font-semibold tracking-wide">Resume</span>
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                Curriculum Vitae
              </h2>
              {resume.available ? (
                <p className="mt-2 text-sm text-slate-600 tabular-nums">
                  Uploaded file: <span className="font-medium text-slate-800">{resume.filename}</span>
                  {resume.sizeBytes ? ` (${formatBytes(resume.sizeBytes)})` : ''}
                </p>
              ) : (
                <p className="mt-2 text-sm text-slate-600">
                  Resume PDF upload is pending. Once Simsi Simon uploads an actual PDF resume via
                  the Admin Portal, visitors can download it directly here.
                </p>
              )}
            </div>

            <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResumeClick}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                Download Resume
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="text-xs font-medium text-slate-500 hover:text-blue-600 transition-colors cursor-pointer"
              >
                Upload or replace PDF in Admin
              </button>
            </div>
          </div>

          {resumeNotice && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2.5 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-900"
            >
              <AlertCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <span>{resumeNotice} </span>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="font-semibold underline hover:text-blue-700 cursor-pointer"
                >
                  Open Admin Portal
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Contact Me Section */}
      <section id="contact" className="bg-white">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Direct Info & Editable Links */}
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-blue-600 tracking-wide">Contact Me</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                Let's Connect
              </h2>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Open to internship opportunities, collaborative student projects, and technical
                discussions. Send a message using the form and it will be stored directly for review.
              </p>

              <div className="mt-8 pt-8 border-t border-slate-200 space-y-5">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Email</p>
                    {socialLinks.email ? (
                      <a
                        href={`mailto:${socialLinks.email}`}
                        className="text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                      >
                        {socialLinks.email}
                      </a>
                    ) : (
                      <p className="text-sm text-slate-500">
                        Not configured yet — editable in Admin Portal
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Github className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">GitHub</p>
                    {isSafeHttpUrl(socialLinks.github) ? (
                      <>
                        <a
                          href={socialLinks.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors break-all"
                        >
                          {socialLinks.github}
                        </a>
                        {socialLinks.github === 'https://github.com' && (
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Placeholder — add your GitHub profile URL in Admin Portal
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-slate-500">
                        Add GitHub profile URL in Admin Portal
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Linkedin className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">LinkedIn</p>
                    {isSafeHttpUrl(socialLinks.linkedin) ? (
                      <>
                        <a
                          href={socialLinks.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors break-all"
                        >
                          {socialLinks.linkedin}
                        </a>
                        {socialLinks.linkedin === 'https://www.linkedin.com' && (
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Placeholder — add your LinkedIn profile URL in Admin Portal
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-slate-500">
                        Add LinkedIn profile URL in Admin Portal
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8">
              <form onSubmit={handleContactSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Internship inquiry or project collaboration"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 resize-y"
                  />
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {formSuccess && (
                  <div
                    role="status"
                    className="flex items-center gap-2 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{formSuccess}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Sending Message...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
