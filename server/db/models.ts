import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 1500 },
    features: { type: [String], default: [] },
    technologies: { type: [String], required: true, default: [] },
    githubUrl: { type: String, trim: true, default: '' },
    liveUrl: { type: String, trim: true, default: '' },
    previewImage: { type: String, trim: true, default: '' },
    category: { type: String, trim: true, default: 'Web Development', maxlength: 60 },
    featured: { type: Boolean, default: false },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const contactMessageSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    subject: { type: String, required: true, trim: true, maxlength: 180 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: { type: String, enum: ['unread', 'read'], default: 'unread' },
  },
  { timestamps: true }
);

const portfolioContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main' },
    aboutBio: { type: String, required: true },
    careerObjective: { type: String, required: true },
    profileImageUrl: { type: String, default: '' },
    education: {
      institution: { type: String, required: true },
      degree: { type: String, required: true },
      period: { type: String, required: true },
      status: { type: String, required: true },
      highlights: { type: String, default: '' },
    },
    socialLinks: {
      email: { type: String, default: '' },
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
    },
    skills: { type: [mongoose.Schema.Types.Mixed], default: [] },
    swocAnalysis: {
      strengths: { type: [String], default: [] },
      weaknesses: { type: [String], default: [] },
      opportunities: { type: [String], default: [] },
      challenges: { type: [String], default: [] },
    },
    internships: { type: [mongoose.Schema.Types.Mixed], default: [] },
    certifications: { type: [mongoose.Schema.Types.Mixed], default: [] },
    achievements: { type: [mongoose.Schema.Types.Mixed], default: [] },
    workshops: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { timestamps: true }
);

const adminCredentialSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'primary' },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const resumeFileSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'primary' },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

export const ProjectModel =
  mongoose.models.Project || mongoose.model('Project', projectSchema);

export const ContactMessageModel =
  mongoose.models.ContactMessage ||
  mongoose.model('ContactMessage', contactMessageSchema);

export const PortfolioContentModel =
  mongoose.models.PortfolioContent ||
  mongoose.model('PortfolioContent', portfolioContentSchema);

export const AdminCredentialModel =
  mongoose.models.AdminCredential ||
  mongoose.model('AdminCredential', adminCredentialSchema);

export const ResumeFileModel =
  mongoose.models.ResumeFile || mongoose.model('ResumeFile', resumeFileSchema);
