import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import type {
  ContactMessageItem,
  PortfolioContent,
  ProjectItem,
  ResumeStatus,
} from '../../src/types/portfolio.ts';
import {
  AdminCredentialModel,
  ContactMessageModel,
  PortfolioContentModel,
  ProjectModel,
  ResumeFileModel,
} from './models.ts';

interface LocalDatabaseSnapshot {
  projects: ProjectItem[];
  messages: ContactMessageItem[];
  content: PortfolioContent;
  adminPasswordHash: string | null;
  resumeMeta: {
    filename: string;
    sizeBytes: number;
    uploadedAt: string;
  } | null;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const LOCAL_DB_PATH = path.join(DATA_DIR, 'portfolio-db.json');
const LOCAL_RESUME_PATH = path.join(DATA_DIR, 'Simsi_Simon_Resume.pdf');

const DEFAULT_PORTFOLIO_CONTENT: PortfolioContent = {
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
  skills: [
    {
      id: 'skill-c',
      name: 'C',
      category: 'Core Programming',
      level: 'Foundational',
      description:
        'Structured programming, control flow, functions, arrays, and foundational problem-solving logic.',
    },
    {
      id: 'skill-java',
      name: 'Java',
      category: 'Object-Oriented Programming',
      level: 'Foundational',
      description:
        'Object-oriented concepts, classes, methods, and core programming exercises.',
    },
    {
      id: 'skill-html',
      name: 'HTML',
      category: 'Web Markup',
      level: 'Foundational',
      description:
        'Semantic document structure, accessible headings, forms, and clean page organization.',
    },
    {
      id: 'skill-css',
      name: 'CSS',
      category: 'Layout & Styling',
      level: 'Foundational',
      description:
        'Responsive layouts using Flexbox and Grid, typography styling, and clean visual presentation.',
    },
    {
      id: 'skill-js',
      name: 'JavaScript',
      category: 'Web Interactivity',
      level: 'Learning',
      description:
        'Learning DOM interactions, client-side form validation, and connecting frontend interfaces to APIs.',
    },
    {
      id: 'skill-php',
      name: 'PHP',
      category: 'Server-Side Web',
      level: 'Learning',
      description:
        'Learning server-side form handling, basic request processing, and web backend fundamentals.',
    },
    {
      id: 'skill-python',
      name: 'Python',
      category: 'General Programming',
      level: 'Learning',
      description:
        'Practicing clean syntax, introductory scripting, and foundational programming logic.',
    },
  ],
  swocAnalysis: {
    strengths: [
      'Academic grounding in C, Java, HTML, and CSS alongside ongoing B.Tech – Information Technology coursework at KRCE.',
      'Consistent curiosity for technology, structured problem-solving, and continuous self-improvement.',
      'Willingness to learn new stacks carefully without skipping foundational concepts.',
    ],
    weaknesses: [
      'Still building deeper hands-on experience in JavaScript, PHP, Python, and end-to-end full-stack workflows.',
      'Limited formal industry exposure so far as an undergraduate student.',
    ],
    opportunities: [
      'Entry-level IT and full-stack development internships to gain practical production experience.',
      'Building and documenting genuine academic and personal projects on GitHub.',
      'Earning verified technical certifications and participating in technical workshops.',
    ],
    challenges: [
      'Balancing undergraduate coursework with practicing modern full-stack tools and frameworks.',
      'Demonstrating practical readiness in competitive internship selections while continuing to build real project work.',
    ],
  },
  internships: [
    {
      id: 'intern-placeholder-1',
      role: 'Internship Details Placeholder — Update via Admin Portal',
      organization: 'Company / Organization Name (Pending)',
      duration: 'Start Date – End Date',
      status: 'placeholder',
      description:
        'Add your genuine internship details here via the Admin Portal and select whether it is an Internship Offer or a Completed Internship. No company experience or responsibilities are assumed.',
      isPlaceholder: true,
    },
  ],
  certifications: [
    {
      id: 'cert-placeholder-1',
      title: 'Earned Certification Placeholder — Update via Admin Portal',
      issuer: 'Issuing Organization (Pending)',
      date: 'Completion Date',
      credentialUrl: '',
      isPlaceholder: true,
    },
  ],
  achievements: [
    {
      id: 'ach-placeholder-1',
      title: 'Achievement Placeholder — Update via Admin Portal',
      context: 'Academic / Technical Event (Pending)',
      date: 'Year',
      description:
        'Add only genuine academic or technical achievements you have received using the Admin Portal.',
      isPlaceholder: true,
    },
  ],
  workshops: [
    {
      id: 'work-placeholder-1',
      title: 'Workshop Placeholder — Update via Admin Portal',
      organizer: 'KRCE / Organizing Body (Pending)',
      date: 'Date',
      topics: 'Add actual workshops attended and key topics learned via the Admin Portal.',
      isPlaceholder: true,
    },
  ],
};

function createSeedProjects(): ProjectItem[] {
  const now = new Date().toISOString();
  return [
    {
      id: crypto.randomUUID(),
      title: 'Academic / Personal Project Placeholder 01',
      description:
        'Placeholder slot for your genuine academic or personal project. Replace this title, description, key features, technologies used, and GitHub link in the Admin Portal.',
      features: [
        'Editable project title, summary, and feature list',
        'Supports genuine GitHub repository and live preview links',
      ],
      technologies: ['HTML', 'CSS', 'JavaScript'],
      githubUrl: '',
      liveUrl: '',
      previewImage: '/src/assets/images/project_preview_web_1795931338536.jpg',
      category: 'Academic Project',
      featured: false,
      isSample: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      title: 'Full-Stack / Programming Project Placeholder 02',
      description:
        'Placeholder slot reserved for an authentic coursework build or personal application you have completed. Edit or delete this placeholder anytime in the Admin Portal.',
      features: [
        'Replace with actual modules and problem statement solved',
        'List only the languages and tools you genuinely used',
      ],
      technologies: ['C', 'Java', 'PHP'],
      githubUrl: '',
      liveUrl: '',
      previewImage: '/src/assets/images/project_preview_system_1795931340732.jpg',
      category: 'Personal Build',
      featured: false,
      isSample: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function mapMongoProject(doc: Record<string, unknown>): ProjectItem {
  const created =
    doc.createdAt instanceof Date
      ? doc.createdAt.toISOString()
      : String(doc.createdAt || new Date().toISOString());
  const updated =
    doc.updatedAt instanceof Date
      ? doc.updatedAt.toISOString()
      : String(doc.updatedAt || created);
  return {
    id: String(doc._id),
    title: String(doc.title || ''),
    description: String(doc.description || ''),
    features: Array.isArray(doc.features) ? doc.features.map(String) : [],
    technologies: Array.isArray(doc.technologies) ? doc.technologies.map(String) : [],
    githubUrl: String(doc.githubUrl || ''),
    liveUrl: String(doc.liveUrl || ''),
    previewImage: String(doc.previewImage || ''),
    category: String(doc.category || 'Academic Project'),
    featured: Boolean(doc.featured),
    isSample: Boolean(doc.isSample),
    createdAt: created,
    updatedAt: updated,
  };
}

function mapMongoMessage(doc: Record<string, unknown>): ContactMessageItem {
  const created =
    doc.createdAt instanceof Date
      ? doc.createdAt.toISOString()
      : String(doc.createdAt || new Date().toISOString());
  return {
    id: String(doc._id),
    fullName: String(doc.fullName || ''),
    email: String(doc.email || ''),
    subject: String(doc.subject || ''),
    message: String(doc.message || ''),
    status: doc.status === 'read' ? 'read' : 'unread',
    createdAt: created,
  };
}

class PortfolioDataStore {
  private useMongo = false;
  private initialized = false;
  private localCache: LocalDatabaseSnapshot | null = null;

  async init(): Promise<void> {
    if (this.initialized) return;

    const mongoUri = process.env.MONGODB_URI?.trim();
    if (mongoUri) {
      try {
        await mongoose.connect(mongoUri, {
          serverSelectionTimeoutMS: 8000,
        });
        this.useMongo = true;
        console.log('[DB] Connected to MongoDB.');
        await this.seedMongoIfEmpty();
        this.initialized = true;
        return;
      } catch (err) {
        console.error('[DB] MongoDB connection failed:', err instanceof Error ? err.message : err);
        throw err;
      }
    }

    this.useMongo = false;
    this.ensureLocalStore();
    console.log(
      '[DB] MONGODB_URI not set — using local development data store (.data/portfolio-db.json).'
    );
    this.initialized = true;
  }

  getDatabaseMode(): 'mongodb' | 'local-store' {
    return this.useMongo ? 'mongodb' : 'local-store';
  }

  isHealthy(): boolean {
    if (this.useMongo) {
      return mongoose.connection.readyState === 1;
    }
    return this.initialized;
  }

  private normalizeContent(raw?: Partial<PortfolioContent> | null): PortfolioContent {
    const base = structuredClone(DEFAULT_PORTFOLIO_CONTENT);
    if (!raw) return base;

    const hasOldGenericBio =
      typeof raw.aboutBio === 'string' &&
      raw.aboutBio.startsWith('I am Simsi, an undergraduate student');

    const resolvedBio =
      !raw.aboutBio || hasOldGenericBio ? base.aboutBio : raw.aboutBio;

    const resolvedObjective =
      !raw.careerObjective ||
      raw.careerObjective.startsWith('To begin my career in an entry-level IT or software engineering internship where I can apply my foundation')
        ? base.careerObjective
        : raw.careerObjective;

    const resolvedEmail =
      !raw.socialLinks?.email || raw.socialLinks.email === 'simsi.it@example.com'
        ? base.socialLinks.email
        : raw.socialLinks.email;

    return {
      aboutBio: resolvedBio,
      careerObjective: resolvedObjective,
      profileImageUrl: raw.profileImageUrl || base.profileImageUrl,
      education: {
        institution: raw.education?.institution || base.education.institution,
        degree:
          raw.education?.degree === 'B.Tech Information Technology'
            ? base.education.degree
            : raw.education?.degree || base.education.degree,
        period: raw.education?.period || base.education.period,
        status: raw.education?.status || base.education.status,
        highlights: raw.education?.highlights || base.education.highlights,
      },
      socialLinks: {
        email: resolvedEmail,
        github: raw.socialLinks?.github || base.socialLinks.github,
        linkedin: raw.socialLinks?.linkedin || base.socialLinks.linkedin,
      },
      skills: Array.isArray(raw.skills) && raw.skills.length > 0 ? raw.skills : base.skills,
      swocAnalysis: raw.swocAnalysis || base.swocAnalysis,
      internships: Array.isArray(raw.internships)
        ? raw.internships.map((item) => ({
            ...item,
            status:
              item.status === 'offer' || item.status === 'completed' || item.status === 'placeholder'
                ? item.status
                : item.isPlaceholder
                ? 'placeholder'
                : 'completed',
          }))
        : base.internships,
      certifications: Array.isArray(raw.certifications) ? raw.certifications : base.certifications,
      achievements: Array.isArray(raw.achievements) ? raw.achievements : base.achievements,
      workshops: Array.isArray(raw.workshops) ? raw.workshops : base.workshops,
    };
  }

  private ensureLocalStore(): LocalDatabaseSnapshot {
    if (this.localCache) return this.localCache;

    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(LOCAL_DB_PATH)) {
      try {
        const raw = fs.readFileSync(LOCAL_DB_PATH, 'utf-8');
        const parsed = JSON.parse(raw) as LocalDatabaseSnapshot;
        const projects = Array.isArray(parsed.projects)
          ? parsed.projects.map((p) => ({
              ...p,
              features: Array.isArray(p.features) ? p.features : [],
            }))
          : createSeedProjects();

        // Replace earlier generic sample placeholders if user hasn't modified them
        const looksLikeOldSeeds =
          projects.length === 3 &&
          projects.every((p) => p.isSample) &&
          projects.some((p) => p.title === 'Responsive Personal & Academic Web Showcase');

        this.localCache = {
          projects: looksLikeOldSeeds ? createSeedProjects() : projects,
          messages: Array.isArray(parsed.messages) ? parsed.messages : [],
          content: this.normalizeContent(parsed.content),
          adminPasswordHash: parsed.adminPasswordHash || null,
          resumeMeta: parsed.resumeMeta || null,
        };
        this.flushLocalStore();
        return this.localCache;
      } catch {
        // Re-seed if unreadable
      }
    }

    this.localCache = {
      projects: createSeedProjects(),
      messages: [],
      content: structuredClone(DEFAULT_PORTFOLIO_CONTENT),
      adminPasswordHash: null,
      resumeMeta: null,
    };
    this.flushLocalStore();
    return this.localCache;
  }

  private flushLocalStore(): void {
    if (!this.localCache) return;
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${LOCAL_DB_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(this.localCache, null, 2), 'utf-8');
    fs.renameSync(tmpPath, LOCAL_DB_PATH);
  }

  private async seedMongoIfEmpty(): Promise<void> {
    const projectCount = await ProjectModel.countDocuments();
    if (projectCount === 0) {
      const seeds = createSeedProjects().map(
        ({ id: _id, createdAt: _c, updatedAt: _u, ...rest }) => rest
      );
      await ProjectModel.insertMany(seeds);
    }

    const contentExists = await PortfolioContentModel.findOne({ key: 'main' }).lean();
    if (!contentExists) {
      await PortfolioContentModel.create({
        key: 'main',
        ...DEFAULT_PORTFOLIO_CONTENT,
      });
    }
  }

  // --- Projects ---
  async listProjects(category?: string): Promise<ProjectItem[]> {
    if (this.useMongo) {
      const filter =
        category && category !== 'All' ? { category: String(category) } : {};
      const docs = await ProjectModel.find(filter)
        .sort({ featured: -1, createdAt: -1 })
        .lean();
      return docs.map((d) => mapMongoProject(d as unknown as Record<string, unknown>));
    }

    const store = this.ensureLocalStore();
    const list =
      category && category !== 'All'
        ? store.projects.filter((p) => p.category === category)
        : [...store.projects];
    return list.sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }

  async createProject(
    input: Omit<ProjectItem, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<ProjectItem> {
    if (this.useMongo) {
      const doc = await ProjectModel.create(input);
      return mapMongoProject(doc.toObject() as unknown as Record<string, unknown>);
    }

    const store = this.ensureLocalStore();
    const now = new Date().toISOString();
    const created: ProjectItem = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    store.projects.unshift(created);
    this.flushLocalStore();
    return created;
  }

  async updateProject(
    id: string,
    input: Partial<Omit<ProjectItem, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<ProjectItem | null> {
    if (this.useMongo) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await ProjectModel.findByIdAndUpdate(
        id,
        { $set: input },
        { new: true, runValidators: true }
      ).lean();
      return doc ? mapMongoProject(doc as unknown as Record<string, unknown>) : null;
    }

    const store = this.ensureLocalStore();
    const idx = store.projects.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const updated: ProjectItem = {
      ...store.projects[idx],
      ...input,
      updatedAt: new Date().toISOString(),
    };
    store.projects[idx] = updated;
    this.flushLocalStore();
    return updated;
  }

  async deleteProject(id: string): Promise<boolean> {
    if (this.useMongo) {
      if (!mongoose.isValidObjectId(id)) return false;
      const res = await ProjectModel.findByIdAndDelete(id);
      return Boolean(res);
    }

    const store = this.ensureLocalStore();
    const prevLen = store.projects.length;
    store.projects = store.projects.filter((p) => p.id !== id);
    if (store.projects.length !== prevLen) {
      this.flushLocalStore();
      return true;
    }
    return false;
  }

  // --- Contact Messages ---
  async createMessage(input: {
    fullName: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<ContactMessageItem> {
    if (this.useMongo) {
      const doc = await ContactMessageModel.create({
        fullName: input.fullName,
        email: input.email,
        subject: input.subject,
        message: input.message,
        status: 'unread',
      });
      return mapMongoMessage(doc.toObject() as unknown as Record<string, unknown>);
    }

    const store = this.ensureLocalStore();
    const created: ContactMessageItem = {
      id: crypto.randomUUID(),
      fullName: input.fullName,
      email: input.email,
      subject: input.subject,
      message: input.message,
      status: 'unread',
      createdAt: new Date().toISOString(),
    };
    store.messages.unshift(created);
    this.flushLocalStore();
    return created;
  }

  async listMessages(): Promise<ContactMessageItem[]> {
    if (this.useMongo) {
      const docs = await ContactMessageModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((d) => mapMongoMessage(d as unknown as Record<string, unknown>));
    }

    const store = this.ensureLocalStore();
    return [...store.messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async updateMessageStatus(
    id: string,
    status: 'read' | 'unread'
  ): Promise<ContactMessageItem | null> {
    if (this.useMongo) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await ContactMessageModel.findByIdAndUpdate(
        id,
        { $set: { status } },
        { new: true }
      ).lean();
      return doc ? mapMongoMessage(doc as unknown as Record<string, unknown>) : null;
    }

    const store = this.ensureLocalStore();
    const msg = store.messages.find((m) => m.id === id);
    if (!msg) return null;
    msg.status = status;
    this.flushLocalStore();
    return msg;
  }

  async deleteMessage(id: string): Promise<boolean> {
    if (this.useMongo) {
      if (!mongoose.isValidObjectId(id)) return false;
      const res = await ContactMessageModel.findByIdAndDelete(id);
      return Boolean(res);
    }

    const store = this.ensureLocalStore();
    const prevLen = store.messages.length;
    store.messages = store.messages.filter((m) => m.id !== id);
    if (store.messages.length !== prevLen) {
      this.flushLocalStore();
      return true;
    }
    return false;
  }

  // --- Editable Portfolio Content ---
  async getPortfolioContent(): Promise<PortfolioContent> {
    if (this.useMongo) {
      const doc = await PortfolioContentModel.findOne({ key: 'main' }).lean();
      if (!doc) return structuredClone(DEFAULT_PORTFOLIO_CONTENT);
      return this.normalizeContent(doc as unknown as Partial<PortfolioContent>);
    }

    return structuredClone(this.ensureLocalStore().content);
  }

  async updatePortfolioContent(content: PortfolioContent): Promise<PortfolioContent> {
    if (this.useMongo) {
      const doc = await PortfolioContentModel.findOneAndUpdate(
        { key: 'main' },
        { $set: { ...content, key: 'main' } },
        { upsert: true, new: true }
      ).lean();
      return this.normalizeContent(doc as unknown as Partial<PortfolioContent>);
    }

    const store = this.ensureLocalStore();
    store.content = structuredClone(content);
    this.flushLocalStore();
    return structuredClone(store.content);
  }

  // --- Admin Credentials ---
  async getClaimedAdminHash(): Promise<string | null> {
    if (this.useMongo) {
      const doc = await AdminCredentialModel.findOne({ key: 'primary' }).lean();
      if (!doc) return null;
      return String((doc as unknown as { passwordHash?: string }).passwordHash || '') || null;
    }

    return this.ensureLocalStore().adminPasswordHash;
  }

  async setClaimedAdminHashIfUnset(passwordHash: string): Promise<boolean> {
    if (this.useMongo) {
      const existing = await AdminCredentialModel.findOne({ key: 'primary' }).lean();
      if (existing) return false;
      try {
        await AdminCredentialModel.create({ key: 'primary', passwordHash });
        return true;
      } catch {
        return false;
      }
    }

    const store = this.ensureLocalStore();
    if (store.adminPasswordHash) return false;
    store.adminPasswordHash = passwordHash;
    this.flushLocalStore();
    return true;
  }

  // --- Resume File ---
  async getResumeStatus(): Promise<ResumeStatus> {
    if (this.useMongo) {
      const doc = await ResumeFileModel.findOne({ key: 'primary' })
        .select('filename sizeBytes updatedAt')
        .lean();
      if (!doc) return { available: false };
      const raw = doc as unknown as { filename: string; sizeBytes: number; updatedAt?: Date };
      return {
        available: true,
        filename: raw.filename,
        sizeBytes: raw.sizeBytes,
        uploadedAt: raw.updatedAt ? raw.updatedAt.toISOString() : new Date().toISOString(),
      };
    }

    const store = this.ensureLocalStore();
    if (!store.resumeMeta || !fs.existsSync(LOCAL_RESUME_PATH)) {
      return { available: false };
    }
    return {
      available: true,
      filename: store.resumeMeta.filename,
      sizeBytes: store.resumeMeta.sizeBytes,
      uploadedAt: store.resumeMeta.uploadedAt,
    };
  }

  async saveResumeFile(filename: string, buffer: Buffer): Promise<ResumeStatus> {
    if (this.useMongo) {
      const doc = await ResumeFileModel.findOneAndUpdate(
        { key: 'primary' },
        {
          $set: {
            key: 'primary',
            filename,
            mimeType: 'application/pdf',
            sizeBytes: buffer.byteLength,
            data: buffer,
          },
        },
        { upsert: true, new: true }
      )
        .select('filename sizeBytes updatedAt')
        .lean();
      const raw = doc as unknown as { filename: string; sizeBytes: number; updatedAt?: Date };
      return {
        available: true,
        filename: raw.filename,
        sizeBytes: raw.sizeBytes,
        uploadedAt: raw.updatedAt ? raw.updatedAt.toISOString() : new Date().toISOString(),
      };
    }

    const store = this.ensureLocalStore();
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(LOCAL_RESUME_PATH, buffer);
    const meta = {
      filename,
      sizeBytes: buffer.byteLength,
      uploadedAt: new Date().toISOString(),
    };
    store.resumeMeta = meta;
    this.flushLocalStore();
    return {
      available: true,
      ...meta,
    };
  }

  async getResumeFile(): Promise<{ filename: string; data: Buffer } | null> {
    if (this.useMongo) {
      const doc = await ResumeFileModel.findOne({ key: 'primary' }).lean();
      if (!doc) return null;
      const raw = doc as unknown as { filename: string; data: Buffer | { buffer: Buffer } };
      const buf = Buffer.isBuffer(raw.data) ? raw.data : Buffer.from(raw.data.buffer);
      return { filename: raw.filename, data: buf };
    }

    const store = this.ensureLocalStore();
    if (!store.resumeMeta || !fs.existsSync(LOCAL_RESUME_PATH)) {
      return null;
    }
    return {
      filename: store.resumeMeta.filename,
      data: fs.readFileSync(LOCAL_RESUME_PATH),
    };
  }

  async deleteResumeFile(): Promise<void> {
    if (this.useMongo) {
      await ResumeFileModel.deleteOne({ key: 'primary' });
      return;
    }

    const store = this.ensureLocalStore();
    store.resumeMeta = null;
    if (fs.existsSync(LOCAL_RESUME_PATH)) {
      fs.unlinkSync(LOCAL_RESUME_PATH);
    }
    this.flushLocalStore();
  }
}

export const dbStore = new PortfolioDataStore();
