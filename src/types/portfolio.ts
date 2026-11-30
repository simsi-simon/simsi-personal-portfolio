export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  features: string[];
  technologies: string[];
  githubUrl: string;
  liveUrl: string;
  previewImage: string;
  category: string;
  featured: boolean;
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessageItem {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read';
  createdAt: string;
}

export interface SkillEntry {
  id: string;
  name: string;
  category: string;
  level: 'Foundational' | 'Practicing' | 'Learning';
  description: string;
}

export interface InternshipEntry {
  id: string;
  role: string;
  organization: string;
  duration: string;
  status: 'offer' | 'completed' | 'placeholder';
  description: string;
  isPlaceholder: boolean;
}

export interface CertificationEntry {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialUrl: string;
  isPlaceholder: boolean;
}

export interface AchievementEntry {
  id: string;
  title: string;
  context: string;
  date: string;
  description: string;
  isPlaceholder: boolean;
}

export interface WorkshopEntry {
  id: string;
  title: string;
  organizer: string;
  date: string;
  topics: string;
  isPlaceholder: boolean;
}

export interface EducationDetails {
  institution: string;
  degree: string;
  period: string;
  status: string;
  highlights: string;
}

export interface SocialLinks {
  email: string;
  github: string;
  linkedin: string;
}

export interface SwocAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  challenges: string[];
}

export interface PortfolioContent {
  aboutBio: string;
  careerObjective: string;
  profileImageUrl: string;
  education: EducationDetails;
  socialLinks: SocialLinks;
  skills: SkillEntry[];
  swocAnalysis: SwocAnalysis;
  internships: InternshipEntry[];
  certifications: CertificationEntry[];
  achievements: AchievementEntry[];
  workshops: WorkshopEntry[];
}

export interface ResumeStatus {
  available: boolean;
  filename?: string;
  sizeBytes?: number;
  uploadedAt?: string;
}

export interface PortfolioBootstrap {
  content: PortfolioContent;
  projects: ProjectItem[];
  resume: ResumeStatus;
}

export interface AuthStatusResponse {
  configured: boolean;
  source: 'env' | 'claimed' | 'unclaimed';
  authenticated: boolean;
  databaseMode: 'mongodb' | 'local-store';
}
