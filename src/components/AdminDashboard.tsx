import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Edit3,
  FileText,
  Lock,
  LogOut,
  Mail,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  claimAdminPassword,
  createProject,
  deleteContactMessage,
  deleteProject,
  deleteResumePdf,
  fetchAdminAuthStatus,
  fetchContactMessages,
  loginAdmin,
  toggleMessageStatus,
  updatePortfolioContent,
  updateProject,
  uploadResumePdf,
} from '../lib/api';
import type {
  AuthStatusResponse,
  ContactMessageItem,
  PortfolioContent,
  ProjectItem,
  ResumeStatus,
} from '../types/portfolio';

interface AdminDashboardProps {
  token: string | null;
  onSetToken: (token: string | null) => void;
  projects: ProjectItem[];
  content: PortfolioContent;
  resume: ResumeStatus;
  onRefreshPortfolio: () => Promise<void>;
  onExitAdmin: () => void;
}

const PREVIEW_PRESETS = [
  {
    label: 'Web Showcase Mockup',
    url: '/src/assets/images/project_preview_web_1795931338536.jpg',
  },
  {
    label: 'Algorithm Node Diagram',
    url: '/src/assets/images/project_preview_algorithm_1795931340717.jpg',
  },
  {
    label: 'Database Portal Desk',
    url: '/src/assets/images/project_preview_system_1795931340732.jpg',
  },
];

type AdminTab = 'projects' | 'messages' | 'profile' | 'resume';

export function AdminDashboard({
  token,
  onSetToken,
  projects,
  content,
  resume,
  onRefreshPortfolio,
  onExitAdmin,
}: AdminDashboardProps) {
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Messages state
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);

  // Project Form state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projTitle, setProjTitle] = useState('');
  const [projDescription, setProjDescription] = useState('');
  const [projFeatures, setProjFeatures] = useState('');
  const [projTech, setProjTech] = useState('');
  const [projCategory, setProjCategory] = useState('Academic Project');
  const [projGithub, setProjGithub] = useState('');
  const [projLive, setProjLive] = useState('');
  const [projImage, setProjImage] = useState(PREVIEW_PRESETS[0].url);
  const [projFeatured, setProjFeatured] = useState(false);
  const [projSample, setProjSample] = useState(false);
  const [projSaving, setProjSaving] = useState(false);
  const [confirmDeleteProjId, setConfirmDeleteProjId] = useState<string | null>(null);

  // Editable Profile & Credentials state
  const [draftContent, setDraftContent] = useState<PortfolioContent>(content);
  const [contentSaving, setContentSaving] = useState(false);

  // Resume Upload state
  const [uploadingResume, setUploadingResume] = useState(false);

  useEffect(() => {
    setDraftContent(content);
  }, [content]);

  const loadAuthStatus = useCallback(async () => {
    setAuthLoading(true);
    try {
      const status = await fetchAdminAuthStatus(token);
      setAuthStatus(status);
      if (!status.authenticated && token) {
        onSetToken(null);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  }, [token, onSetToken]);

  useEffect(() => {
    loadAuthStatus();
  }, [loadAuthStatus]);

  const loadMessages = useCallback(async () => {
    if (!token) return;
    setMessagesLoading(true);
    try {
      const list = await fetchContactMessages(token);
      setMessages(list);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load messages.',
      });
    } finally {
      setMessagesLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token && authStatus?.authenticated) {
      loadMessages();
    }
  }, [token, authStatus?.authenticated, loadMessages]);

  const handleClaimSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await claimAdminPassword(password);
      onSetToken(res.token);
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Failed to set admin password.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!password) {
      setAuthError('Please enter your admin password.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await loginAdmin(password);
      onSetToken(res.token);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid password.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const resetProjectForm = () => {
    setEditingProjectId(null);
    setProjTitle('');
    setProjDescription('');
    setProjFeatures('');
    setProjTech('');
    setProjCategory('Academic Project');
    setProjGithub('');
    setProjLive('');
    setProjImage(PREVIEW_PRESETS[0].url);
    setProjFeatured(false);
    setProjSample(false);
  };

  const startEditProject = (p: ProjectItem) => {
    setEditingProjectId(p.id);
    setProjTitle(p.title);
    setProjDescription(p.description);
    setProjFeatures((p.features || []).join('\n'));
    setProjTech(p.technologies.join(', '));
    setProjCategory(p.category || 'Academic Project');
    setProjGithub(p.githubUrl || '');
    setProjLive(p.liveUrl || '');
    setProjImage(p.previewImage || '');
    setProjFeatured(p.featured);
    setProjSample(p.isSample);
    setFeedback(null);
  };

  const handleProjectSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setFeedback(null);

    const technologies = projTech
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const features = projFeatures
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (projTitle.trim().length < 2) {
      setFeedback({ type: 'error', text: 'Project title must be at least 2 characters.' });
      return;
    }
    if (projDescription.trim().length < 10) {
      setFeedback({ type: 'error', text: 'Project description must be at least 10 characters.' });
      return;
    }
    if (technologies.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Enter at least one technology (comma-separated, e.g. HTML, CSS, PHP).',
      });
      return;
    }

    setProjSaving(true);
    try {
      const payload = {
        title: projTitle.trim(),
        description: projDescription.trim(),
        features,
        technologies,
        category: projCategory.trim() || 'Academic Project',
        githubUrl: projGithub.trim(),
        liveUrl: projLive.trim(),
        previewImage: projImage.trim(),
        featured: projFeatured,
        isSample: projSample,
      };

      if (editingProjectId) {
        await updateProject(token, editingProjectId, payload);
        setFeedback({ type: 'success', text: 'Project updated in database.' });
      } else {
        await createProject(token, payload);
        setFeedback({ type: 'success', text: 'New project added to database.' });
      }
      resetProjectForm();
      await onRefreshPortfolio();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save project.',
      });
    } finally {
      setProjSaving(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!token) return;
    setFeedback(null);
    try {
      await deleteProject(token, id);
      setConfirmDeleteProjId(null);
      if (editingProjectId === id) resetProjectForm();
      await onRefreshPortfolio();
      setFeedback({ type: 'success', text: 'Project deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete project.',
      });
    }
  };

  const handleToggleMessage = async (msg: ContactMessageItem) => {
    if (!token) return;
    try {
      const nextStatus = msg.status === 'read' ? 'unread' : 'read';
      const updated = await toggleMessageStatus(token, msg.id, nextStatus);
      setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update message status.',
      });
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!token) return;
    try {
      await deleteContactMessage(token, id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setFeedback({ type: 'success', text: 'Contact message deleted.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete message.',
      });
    }
  };

  const handleSaveContent = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setFeedback(null);
    setContentSaving(true);
    try {
      await updatePortfolioContent(token, draftContent);
      await onRefreshPortfolio();
      setFeedback({ type: 'success', text: 'Profile and experience details saved.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save portfolio content.',
      });
    } finally {
      setContentSaving(false);
    }
  };

  const handleResumeUpload = async (file: File | null) => {
    if (!token || !file) return;
    setFeedback(null);
    if (file.type !== 'application/pdf') {
      setFeedback({ type: 'error', text: 'Please select a valid PDF file (.pdf).' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'PDF file must be 5 MB or smaller.' });
      return;
    }
    setUploadingResume(true);
    try {
      await uploadResumePdf(token, file);
      await onRefreshPortfolio();
      setFeedback({ type: 'success', text: 'Resume PDF uploaded successfully.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Resume upload failed.',
      });
    } finally {
      setUploadingResume(false);
    }
  };

  const handleDeleteResume = async () => {
    if (!token) return;
    setFeedback(null);
    try {
      await deleteResumePdf(token);
      await onRefreshPortfolio();
      setFeedback({ type: 'success', text: 'Uploaded resume removed.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to remove resume.',
      });
    }
  };

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Portfolio
            </button>
            <span aria-hidden="true" className="text-slate-300">|</span>
            <span className="text-sm font-bold text-slate-900 whitespace-nowrap">
              Simsi Simon Admin Portal
            </span>
          </div>

          <div className="flex items-center gap-4">
            {authStatus && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Database className="w-3.5 h-3.5 text-blue-600" />
                {authStatus.databaseMode === 'mongodb'
                  ? 'MongoDB Connected'
                  : 'Local Store (Set MONGODB_URI for Atlas)'}
              </span>
            )}
            {token && authStatus?.authenticated && (
              <button
                type="button"
                onClick={() => {
                  onSetToken(null);
                  setMessages([]);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:border-red-300 hover:text-red-700 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {authLoading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
            Checking admin authentication status...
          </div>
        ) : !token || !authStatus?.authenticated ? (
          <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8 mt-8">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <Lock className="w-5 h-5" />
            </div>

            {authStatus?.source === 'unclaimed' ? (
              <>
                <h1 className="text-xl font-bold text-slate-900">First-Run Admin Setup</h1>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  No <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">ADMIN_PASSWORD</code> environment
                  variable is set yet. Create your admin password now to secure portfolio editing.
                </p>

                <form onSubmit={handleClaimSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="claim-password"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Choose Admin Password (min 8 chars)
                    </label>
                    <input
                      id="claim-password"
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="claim-confirm"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="claim-confirm"
                      type="password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  {authError && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {authSubmitting ? 'Saving...' : 'Create Admin Password'}
                  </button>
                </form>
              </>
            ) : (
              <>
                <h1 className="text-xl font-bold text-slate-900">Admin Sign In</h1>
                <p className="mt-2 text-sm text-slate-600">
                  Enter your admin password to manage projects, experience entries, resume PDF, and
                  contact messages.
                </p>

                <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Admin Password
                    </label>
                    <input
                      id="login-password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  {authError && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {authSubmitting ? 'Signing in...' : 'Sign In'}
                  </button>
                </form>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Admin Tab Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Admin sections"
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
              >
                {(
                  [
                    { id: 'projects', label: `Projects (${projects.length})` },
                    { id: 'messages', label: `Messages (${unreadCount} unread)` },
                    { id: 'profile', label: 'Profile & Experience' },
                    { id: 'resume', label: 'Resume & Database' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setFeedback(null);
                    }}
                    className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                      activeTab === tab.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {feedback && (
              <div
                role={feedback.type === 'error' ? 'alert' : 'status'}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-lg border text-sm ${
                  feedback.type === 'error'
                    ? 'bg-red-50 border-red-200 text-red-800'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* TAB 1: PROJECTS CRUD */}
            {activeTab === 'projects' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Project Form */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200">
                    <h2 className="text-base font-bold text-slate-900">
                      {editingProjectId ? 'Edit Project' : 'Add New Project'}
                    </h2>
                    {editingProjectId && (
                      <button
                        type="button"
                        onClick={resetProjectForm}
                        className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleProjectSubmit} className="mt-5 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Project Name
                      </label>
                      <input
                        type="text"
                        required
                        value={projTitle}
                        onChange={(e) => setProjTitle(e.target.value)}
                        placeholder="e.g. Library Management System"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Category
                      </label>
                      <input
                        type="text"
                        value={projCategory}
                        onChange={(e) => setProjCategory(e.target.value)}
                        placeholder="Web Development, Algorithms, Database Systems..."
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Description
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={projDescription}
                        onChange={(e) => setProjDescription(e.target.value)}
                        placeholder="Describe what the project does and your implementation..."
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Key Features (one per line, optional)
                      </label>
                      <textarea
                        rows={3}
                        value={projFeatures}
                        onChange={(e) => setProjFeatures(e.target.value)}
                        placeholder={"Responsive layout\nDatabase-backed CRUD"}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Technologies Used (comma-separated)
                      </label>
                      <input
                        type="text"
                        required
                        value={projTech}
                        onChange={(e) => setProjTech(e.target.value)}
                        placeholder="HTML, CSS, JavaScript, Python"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        GitHub Repository URL
                      </label>
                      <input
                        type="url"
                        value={projGithub}
                        onChange={(e) => setProjGithub(e.target.value)}
                        placeholder="https://github.com/username/repo"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Live Demo URL (optional)
                      </label>
                      <input
                        type="url"
                        value={projLive}
                        onChange={(e) => setProjLive(e.target.value)}
                        placeholder="https://..."
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Preview Image URL
                      </label>
                      <input
                        type="text"
                        value={projImage}
                        onChange={(e) => setProjImage(e.target.value)}
                        placeholder="/src/assets/images/..."
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                      <div className="mt-2 flex flex-wrap gap-2">
                        {PREVIEW_PRESETS.map((preset) => (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => setProjImage(preset.url)}
                            className="text-[11px] font-medium text-blue-600 hover:underline cursor-pointer"
                          >
                            Use {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-6 pt-1">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={projFeatured}
                          onChange={(e) => setProjFeatured(e.target.checked)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                        />
                        Featured project
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={projSample}
                          onChange={(e) => setProjSample(e.target.checked)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                        />
                        Mark as sample
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={projSaving}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {editingProjectId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      {projSaving
                        ? 'Saving...'
                        : editingProjectId
                        ? 'Save Project Changes'
                        : 'Add Project'}
                    </button>
                  </form>
                </div>

                {/* Existing Projects List */}
                <div className="lg:col-span-7 space-y-4">
                  {projects.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                      No projects in database yet. Use the form on the left to add your first project.
                    </div>
                  ) : (
                    projects.map((p) => (
                      <div
                        key={p.id}
                        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <p className="text-xs font-medium text-slate-500">
                            {p.category}
                            {p.isSample && ' · Sample'}
                            {p.featured && ' · Featured'}
                          </p>
                          <h3 className="text-base font-semibold text-slate-900">{p.title}</h3>
                          <p className="text-sm text-slate-600 line-clamp-2">{p.description}</p>
                          <p className="font-mono text-xs text-slate-500 pt-1">
                            {p.technologies.join(' · ')}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditProject(p)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:border-blue-600 hover:text-blue-600 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>

                          {confirmDeleteProjId === p.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteProject(p.id)}
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProjId(null)}
                                className="px-2 py-1.5 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProjId(p.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: CONTACT MESSAGES INBOX */}
            {activeTab === 'messages' && (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-blue-600" />
                    <h2 className="text-base font-bold text-slate-900">Contact Submissions</h2>
                  </div>
                  <button
                    type="button"
                    onClick={loadMessages}
                    className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    Refresh
                  </button>
                </div>

                {messagesLoading ? (
                  <div className="p-8 text-center text-sm text-slate-500">Loading messages...</div>
                ) : messages.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    No contact form submissions yet. Messages submitted from the public Contact form
                    will appear here.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {messages.map((msg) => (
                      <div key={msg.id} className="p-6 flex flex-col sm:flex-row justify-between gap-4">
                        <div className="space-y-1.5 max-w-3xl">
                          <p className="text-xs font-medium text-slate-500 tabular-nums">
                            <span
                              className={
                                msg.status === 'unread'
                                  ? 'font-semibold text-blue-600'
                                  : 'text-slate-500'
                              }
                            >
                              {msg.status === 'unread' ? 'Unread' : 'Read'}
                            </span>
                            <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                            <span>{new Date(msg.createdAt).toLocaleString()}</span>
                          </p>
                          <h3 className="text-base font-semibold text-slate-900">{msg.subject}</h3>
                          <p className="text-xs font-medium text-slate-700">
                            From: {msg.fullName} ({msg.email})
                          </p>
                          <p className="pt-1 text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                            {msg.message}
                          </p>
                        </div>

                        <div className="flex items-start gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleMessage(msg)}
                            className="px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:border-blue-600 hover:text-blue-600 cursor-pointer"
                          >
                            Mark {msg.status === 'read' ? 'Unread' : 'Read'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: PROFILE, EDUCATION, SOCIAL LINKS & EXPERIENCE */}
            {activeTab === 'profile' && (
              <form onSubmit={handleSaveContent} className="space-y-8">
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                  <h2 className="text-base font-bold text-slate-900">
                    About Me, Education & Social Links
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        About Bio
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={draftContent.aboutBio}
                        onChange={(e) =>
                          setDraftContent({ ...draftContent, aboutBio: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Career Objective
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={draftContent.careerObjective}
                        onChange={(e) =>
                          setDraftContent({ ...draftContent, careerObjective: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Institution
                      </label>
                      <input
                        type="text"
                        value={draftContent.education.institution}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            education: { ...draftContent.education, institution: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Degree
                      </label>
                      <input
                        type="text"
                        value={draftContent.education.degree}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            education: { ...draftContent.education, degree: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Period
                      </label>
                      <input
                        type="text"
                        value={draftContent.education.period}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            education: { ...draftContent.education, period: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Status
                      </label>
                      <input
                        type="text"
                        value={draftContent.education.status}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            education: { ...draftContent.education, status: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Public Contact Email
                      </label>
                      <input
                        type="email"
                        value={draftContent.socialLinks.email}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            socialLinks: { ...draftContent.socialLinks, email: e.target.value },
                          })
                        }
                        placeholder="simsi@example.com"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        GitHub Profile URL
                      </label>
                      <input
                        type="url"
                        value={draftContent.socialLinks.github}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            socialLinks: { ...draftContent.socialLinks, github: e.target.value },
                          })
                        }
                        placeholder="https://github.com/username"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        LinkedIn Profile URL
                      </label>
                      <input
                        type="url"
                        value={draftContent.socialLinks.linkedin}
                        onChange={(e) =>
                          setDraftContent({
                            ...draftContent,
                            socialLinks: { ...draftContent.socialLinks, linkedin: e.target.value },
                          })
                        }
                        placeholder="https://linkedin.com/in/username"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                {/* Editable Credentials Sub-Sections */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Internships */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">Internship Experience</h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftContent({
                            ...draftContent,
                            internships: [
                              ...draftContent.internships,
                              {
                                id: crypto.randomUUID(),
                                role: '',
                                organization: '',
                                duration: '',
                                status: 'offer',
                                description: '',
                                isPlaceholder: false,
                              },
                            ],
                          })
                        }
                        className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        + Add Internship
                      </button>
                    </div>
                    {draftContent.internships.map((item, idx) => (
                      <div key={item.id} className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            placeholder="Role title"
                            value={item.role}
                            onChange={(e) => {
                              const next = [...draftContent.internships];
                              next[idx] = { ...item, role: e.target.value, isPlaceholder: false };
                              setDraftContent({ ...draftContent, internships: next });
                            }}
                            className="sm:col-span-2 w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                          />
                          <select
                            value={item.status || 'placeholder'}
                            onChange={(e) => {
                              const val = e.target.value as 'offer' | 'completed' | 'placeholder';
                              const next = [...draftContent.internships];
                              next[idx] = {
                                ...item,
                                status: val,
                                isPlaceholder: val === 'placeholder',
                              };
                              setDraftContent({ ...draftContent, internships: next });
                            }}
                            className="w-full px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-md"
                          >
                            <option value="offer">Internship Offer</option>
                            <option value="completed">Completed Internship</option>
                            <option value="placeholder">Editable Placeholder</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Organization"
                            value={item.organization}
                            onChange={(e) => {
                              const next = [...draftContent.internships];
                              next[idx] = { ...item, organization: e.target.value, isPlaceholder: false };
                              setDraftContent({ ...draftContent, internships: next });
                            }}
                            className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                          />
                          <input
                            type="text"
                            placeholder="Duration"
                            value={item.duration}
                            onChange={(e) => {
                              const next = [...draftContent.internships];
                              next[idx] = { ...item, duration: e.target.value, isPlaceholder: false };
                              setDraftContent({ ...draftContent, internships: next });
                            }}
                            className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                          />
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Verified details or offer notes"
                          value={item.description}
                          onChange={(e) => {
                            const next = [...draftContent.internships];
                            next[idx] = { ...item, description: e.target.value, isPlaceholder: false };
                            setDraftContent({ ...draftContent, internships: next });
                          }}
                          className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraftContent({
                              ...draftContent,
                              internships: draftContent.internships.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                        >
                          Remove Entry
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Certifications */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">Technical Certifications</h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftContent({
                            ...draftContent,
                            certifications: [
                              ...draftContent.certifications,
                              {
                                id: crypto.randomUUID(),
                                title: '',
                                issuer: '',
                                date: '',
                                credentialUrl: '',
                                isPlaceholder: false,
                              },
                            ],
                          })
                        }
                        className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        + Add Certification
                      </button>
                    </div>
                    {draftContent.certifications.map((item, idx) => (
                      <div key={item.id} className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
                        <input
                          type="text"
                          placeholder="Certification title"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...draftContent.certifications];
                            next[idx] = { ...item, title: e.target.value, isPlaceholder: false };
                            setDraftContent({ ...draftContent, certifications: next });
                          }}
                          className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Issuer"
                            value={item.issuer}
                            onChange={(e) => {
                              const next = [...draftContent.certifications];
                              next[idx] = { ...item, issuer: e.target.value, isPlaceholder: false };
                              setDraftContent({ ...draftContent, certifications: next });
                            }}
                            className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                          />
                          <input
                            type="text"
                            placeholder="Date"
                            value={item.date}
                            onChange={(e) => {
                              const next = [...draftContent.certifications];
                              next[idx] = { ...item, date: e.target.value, isPlaceholder: false };
                              setDraftContent({ ...draftContent, certifications: next });
                            }}
                            className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                          />
                        </div>
                        <input
                          type="url"
                          placeholder="Credential URL (optional)"
                          value={item.credentialUrl}
                          onChange={(e) => {
                            const next = [...draftContent.certifications];
                            next[idx] = { ...item, credentialUrl: e.target.value, isPlaceholder: false };
                            setDraftContent({ ...draftContent, certifications: next });
                          }}
                          className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraftContent({
                              ...draftContent,
                              certifications: draftContent.certifications.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                        >
                          Remove Entry
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Achievements */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">Achievements</h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftContent({
                            ...draftContent,
                            achievements: [
                              ...draftContent.achievements,
                              {
                                id: crypto.randomUUID(),
                                title: '',
                                context: '',
                                date: '',
                                description: '',
                                isPlaceholder: false,
                              },
                            ],
                          })
                        }
                        className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        + Add Achievement
                      </button>
                    </div>
                    {draftContent.achievements.map((item, idx) => (
                      <div key={item.id} className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
                        <input
                          type="text"
                          placeholder="Achievement title"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...draftContent.achievements];
                            next[idx] = { ...item, title: e.target.value, isPlaceholder: false };
                            setDraftContent({ ...draftContent, achievements: next });
                          }}
                          className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Event / Context"
                            value={item.context}
                            onChange={(e) => {
                              const next = [...draftContent.achievements];
                              next[idx] = { ...item, context: e.target.value, isPlaceholder: false };
                              setDraftContent({ ...draftContent, achievements: next });
                            }}
                            className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                          />
                          <input
                            type="text"
                            placeholder="Date / Year"
                            value={item.date}
                            onChange={(e) => {
                              const next = [...draftContent.achievements];
                              next[idx] = { ...item, date: e.target.value, isPlaceholder: false };
                              setDraftContent({ ...draftContent, achievements: next });
                            }}
                            className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                          />
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Details"
                          value={item.description}
                          onChange={(e) => {
                            const next = [...draftContent.achievements];
                            next[idx] = { ...item, description: e.target.value, isPlaceholder: false };
                            setDraftContent({ ...draftContent, achievements: next });
                          }}
                          className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraftContent({
                              ...draftContent,
                              achievements: draftContent.achievements.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                        >
                          Remove Entry
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Workshops */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900">Workshops</h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftContent({
                            ...draftContent,
                            workshops: [
                              ...draftContent.workshops,
                              {
                                id: crypto.randomUUID(),
                                title: '',
                                organizer: '',
                                date: '',
                                topics: '',
                                isPlaceholder: false,
                              },
                            ],
                          })
                        }
                        className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        + Add Workshop
                      </button>
                    </div>
                    {draftContent.workshops.map((item, idx) => (
                      <div key={item.id} className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
                        <input
                          type="text"
                          placeholder="Workshop title"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...draftContent.workshops];
                            next[idx] = { ...item, title: e.target.value, isPlaceholder: false };
                            setDraftContent({ ...draftContent, workshops: next });
                          }}
                          className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Organizer"
                            value={item.organizer}
                            onChange={(e) => {
                              const next = [...draftContent.workshops];
                              next[idx] = { ...item, organizer: e.target.value, isPlaceholder: false };
                              setDraftContent({ ...draftContent, workshops: next });
                            }}
                            className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                          />
                          <input
                            type="text"
                            placeholder="Date"
                            value={item.date}
                            onChange={(e) => {
                              const next = [...draftContent.workshops];
                              next[idx] = { ...item, date: e.target.value, isPlaceholder: false };
                              setDraftContent({ ...draftContent, workshops: next });
                            }}
                            className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                          />
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Topics covered"
                          value={item.topics}
                          onChange={(e) => {
                            const next = [...draftContent.workshops];
                            next[idx] = { ...item, topics: e.target.value, isPlaceholder: false };
                            setDraftContent({ ...draftContent, workshops: next });
                          }}
                          className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraftContent({
                              ...draftContent,
                              workshops: draftContent.workshops.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                        >
                          Remove Entry
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Editable SWOC Analysis */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">SWOC Analysis</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Enter one point per line for Strengths, Weaknesses, Opportunities, and
                      Challenges.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {(
                      [
                        { key: 'strengths', label: 'Strengths' },
                        { key: 'weaknesses', label: 'Weaknesses' },
                        { key: 'opportunities', label: 'Opportunities' },
                        { key: 'challenges', label: 'Challenges' },
                      ] as const
                    ).map(({ key, label }) => (
                      <div key={key}>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {label} (one per line)
                        </label>
                        <textarea
                          rows={4}
                          value={(draftContent.swocAnalysis?.[key] || []).join('\n')}
                          onChange={(e) => {
                            const lines = e.target.value.split('\n');
                            setDraftContent({
                              ...draftContent,
                              swocAnalysis: {
                                ...(draftContent.swocAnalysis || {
                                  strengths: [],
                                  weaknesses: [],
                                  opportunities: [],
                                  challenges: [],
                                }),
                                [key]: lines,
                              },
                            });
                          }}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Editable Skills */}
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">Technical Skills</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Keep skill levels accurate (Foundational, Practicing, or Learning).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftContent({
                          ...draftContent,
                          skills: [
                            ...(draftContent.skills || []),
                            {
                              id: crypto.randomUUID(),
                              name: '',
                              category: 'Core Programming',
                              level: 'Learning',
                              description: '',
                            },
                          ],
                        })
                      }
                      className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      + Add Skill
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(draftContent.skills || []).map((skill, idx) => (
                      <div
                        key={skill.id}
                        className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5"
                      >
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            placeholder="Skill (e.g. C)"
                            value={skill.name}
                            onChange={(e) => {
                              const next = [...draftContent.skills];
                              next[idx] = { ...skill, name: e.target.value };
                              setDraftContent({ ...draftContent, skills: next });
                            }}
                            className="px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                          />
                          <input
                            type="text"
                            placeholder="Category"
                            value={skill.category}
                            onChange={(e) => {
                              const next = [...draftContent.skills];
                              next[idx] = { ...skill, category: e.target.value };
                              setDraftContent({ ...draftContent, skills: next });
                            }}
                            className="px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                          />
                          <select
                            value={skill.level}
                            onChange={(e) => {
                              const next = [...draftContent.skills];
                              next[idx] = {
                                ...skill,
                                level: e.target.value as 'Foundational' | 'Practicing' | 'Learning',
                              };
                              setDraftContent({ ...draftContent, skills: next });
                            }}
                            className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-md"
                          >
                            <option value="Foundational">Foundational</option>
                            <option value="Practicing">Practicing</option>
                            <option value="Learning">Learning</option>
                          </select>
                        </div>
                        <input
                          type="text"
                          placeholder="Accurate description"
                          value={skill.description}
                          onChange={(e) => {
                            const next = [...draftContent.skills];
                            next[idx] = { ...skill, description: e.target.value };
                            setDraftContent({ ...draftContent, skills: next });
                          }}
                          className="w-full px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraftContent({
                              ...draftContent,
                              skills: draftContent.skills.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                        >
                          Remove Skill
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={contentSaving}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    {contentSaving ? 'Saving Changes...' : 'Save All Profile & Experience Changes'}
                  </button>
                </div>
              </form>
            )}

            {/* TAB 4: RESUME UPLOAD & DATABASE STATUS */}
            {activeTab === 'resume' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <h2 className="text-base font-bold text-slate-900">Resume PDF Upload</h2>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Upload your actual PDF resume (max 5 MB). It will be stored in the backend
                    database and served directly when visitors click Download Resume.
                  </p>

                  {resume.available ? (
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{resume.filename}</p>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {resume.sizeBytes ? `${Math.round(resume.sizeBytes / 1024)} KB` : ''}
                          {resume.uploadedAt
                            ? ` · Uploaded ${new Date(resume.uploadedAt).toLocaleDateString()}`
                            : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleDeleteResume}
                        className="px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs font-medium text-slate-500">
                      Status: No resume uploaded yet.
                    </p>
                  )}

                  <label className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer">
                    <Upload className="w-4 h-4" />
                    {uploadingResume
                      ? 'Uploading PDF...'
                      : resume.available
                      ? 'Replace Resume PDF'
                      : 'Upload Resume PDF'}
                    <input
                      type="file"
                      accept="application/pdf,.pdf"
                      disabled={uploadingResume}
                      onChange={(e) => handleResumeUpload(e.target.files?.[0] || null)}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <Database className="w-5 h-5 text-blue-600" />
                    <h2 className="text-base font-bold text-slate-900">
                      Database & Deployment Status
                    </h2>
                  </div>

                  <div className="space-y-3 text-sm text-slate-600">
                    <p>
                      Active Persistence Mode:{' '}
                      <span className="font-semibold text-slate-900">
                        {authStatus.databaseMode === 'mongodb'
                          ? 'MongoDB (Mongoose)'
                          : 'Local Development Data Store'}
                      </span>
                    </p>
                    <p>
                      Admin Auth Source:{' '}
                      <span className="font-semibold text-slate-900">
                        {authStatus.source === 'env'
                          ? 'ADMIN_PASSWORD Environment Variable'
                          : 'First-Run Scrypt Credential'}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
                      For cloud production, set <code className="font-mono">MONGODB_URI</code> and{' '}
                      <code className="font-mono">ADMIN_PASSWORD</code> in your Render environment
                      settings, and follow <code className="font-mono">DEPLOYMENT.md</code> for
                      Vercel + Render + MongoDB Atlas setup.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
