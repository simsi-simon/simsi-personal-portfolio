import express from 'express';
import multer from 'multer';
import type { PortfolioContent } from '../../src/types/portfolio.ts';
import {
  createSessionToken,
  extractBearerToken,
  getAuthConfigurationState,
  hashPassword,
  requireAdmin,
  verifyAdminPassword,
  verifySessionToken,
} from '../auth.ts';
import { dbStore } from '../db/store.ts';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
  },
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeSafeUrl(raw: unknown, allowRelativeAsset = false): string | null {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (allowRelativeAsset && trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function asTrimmedString(val: unknown, maxLen: number): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (trimmed.length > maxLen) return null;
  return trimmed;
}

export function createApiRouter(): express.Router {
  const router = express.Router();

  // Health endpoint
  router.get('/health', (_req, res) => {
    res.json({
      status: dbStore.isHealthy() ? 'ok' : 'degraded',
      database: dbStore.getDatabaseMode(),
      connected: dbStore.isHealthy(),
    });
  });

  // Public bootstrap data
  router.get('/portfolio', async (_req, res, next) => {
    try {
      const [content, projects, resume] = await Promise.all([
        dbStore.getPortfolioContent(),
        dbStore.listProjects(),
        dbStore.getResumeStatus(),
      ]);
      res.json({ content, projects, resume });
    } catch (err) {
      next(err);
    }
  });

  // Public Projects list
  router.get('/projects', async (req, res, next) => {
    try {
      const rawCat = req.query.category;
      const category = typeof rawCat === 'string' ? rawCat.trim() : undefined;
      const projects = await dbStore.listProjects(category);
      res.json({ projects });
    } catch (err) {
      next(err);
    }
  });

  // Public Contact submission
  router.post('/contact', async (req, res, next) => {
    try {
      const fullName = asTrimmedString(req.body?.fullName, 100);
      const email = asTrimmedString(req.body?.email, 160);
      const subject = asTrimmedString(req.body?.subject, 180);
      const message = asTrimmedString(req.body?.message, 3000);

      if (!fullName || fullName.length < 2) {
        res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
        return;
      }
      if (!email || !EMAIL_REGEX.test(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (!subject || subject.length < 3) {
        res.status(400).json({ error: 'Please enter a subject (at least 3 characters).' });
        return;
      }
      if (!message || message.length < 10) {
        res.status(400).json({ error: 'Please enter a message (at least 10 characters).' });
        return;
      }

      const saved = await dbStore.createMessage({
        fullName,
        email: email.toLowerCase(),
        subject,
        message,
      });

      res.status(201).json({
        message: 'Thank you for reaching out. Your message has been saved.',
        id: saved.id,
      });
    } catch (err) {
      next(err);
    }
  });

  // Public Resume status & download
  router.get('/resume/status', async (_req, res, next) => {
    try {
      const status = await dbStore.getResumeStatus();
      res.json(status);
    } catch (err) {
      next(err);
    }
  });

  router.get('/resume/download', async (_req, res, next) => {
    try {
      const file = await dbStore.getResumeFile();
      if (!file) {
        res.status(404).json({
          error: 'No resume PDF has been uploaded yet.',
        });
        return;
      }
      const safeName = file.filename.replace(/[^a-zA-Z0-9._-]/g, '_') || 'Simsi_Resume.pdf';
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(file.data);
    } catch (err) {
      next(err);
    }
  });

  // --- Admin Auth Endpoints ---
  router.get('/admin/auth-status', async (req, res, next) => {
    try {
      const config = await getAuthConfigurationState();
      const token = extractBearerToken(req);
      const authenticated = Boolean(token && verifySessionToken(token));
      res.json({
        ...config,
        authenticated,
        databaseMode: dbStore.getDatabaseMode(),
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/admin/claim', async (req, res, next) => {
    try {
      const config = await getAuthConfigurationState();
      if (config.configured) {
        res.status(409).json({
          error: 'Admin password is already configured. Please sign in instead.',
        });
        return;
      }

      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({
          error: 'Admin password must be between 8 and 128 characters.',
        });
        return;
      }

      const hash = hashPassword(password);
      const claimed = await dbStore.setClaimedAdminHashIfUnset(hash);
      if (!claimed) {
        res.status(409).json({
          error: 'Admin password was already claimed.',
        });
        return;
      }

      const session = createSessionToken();
      res.status(201).json(session);
    } catch (err) {
      next(err);
    }
  });

  router.post('/admin/login', async (req, res, next) => {
    try {
      const config = await getAuthConfigurationState();
      if (!config.configured) {
        res.status(400).json({
          error: 'Admin password has not been set up yet. Complete first-run setup first.',
        });
        return;
      }

      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (!password) {
        res.status(400).json({ error: 'Password is required.' });
        return;
      }

      const valid = await verifyAdminPassword(password);
      if (!valid) {
        res.status(401).json({ error: 'Invalid admin password.' });
        return;
      }

      const session = createSessionToken();
      res.json(session);
    } catch (err) {
      next(err);
    }
  });

  // --- Protected Admin Project CRUD ---
  router.post('/projects', requireAdmin, async (req, res, next) => {
    try {
      const title = asTrimmedString(req.body?.title, 120);
      const description = asTrimmedString(req.body?.description, 1500);
      const category = asTrimmedString(req.body?.category, 60) || 'Web Development';

      if (!title || title.length < 2) {
        res.status(400).json({ error: 'Project title is required (min 2 characters).' });
        return;
      }
      if (!description || description.length < 10) {
        res.status(400).json({ error: 'Project description is required (min 10 characters).' });
        return;
      }

      const rawTech = req.body?.technologies;
      const technologies = Array.isArray(rawTech)
        ? rawTech
            .filter((t): t is string => typeof t === 'string')
            .map((t) => t.trim())
            .filter(Boolean)
            .slice(0, 12)
        : [];
      if (technologies.length === 0) {
        res.status(400).json({ error: 'Include at least one technology.' });
        return;
      }

      const rawFeatures = req.body?.features;
      const features = Array.isArray(rawFeatures)
        ? rawFeatures
            .filter((f): f is string => typeof f === 'string')
            .map((f) => f.trim().slice(0, 200))
            .filter(Boolean)
            .slice(0, 8)
        : [];

      const githubUrl = sanitizeSafeUrl(req.body?.githubUrl);
      if (githubUrl === null) {
        res.status(400).json({ error: 'GitHub URL must be a valid http(s) link.' });
        return;
      }
      const liveUrl = sanitizeSafeUrl(req.body?.liveUrl);
      if (liveUrl === null) {
        res.status(400).json({ error: 'Live URL must be a valid http(s) link.' });
        return;
      }
      const previewImage = sanitizeSafeUrl(req.body?.previewImage, true);
      if (previewImage === null) {
        res.status(400).json({ error: 'Preview image must be a valid http(s) URL or local asset path.' });
        return;
      }

      const created = await dbStore.createProject({
        title,
        description,
        features,
        technologies,
        githubUrl,
        liveUrl,
        previewImage,
        category,
        featured: Boolean(req.body?.featured),
        isSample: Boolean(req.body?.isSample),
      });

      res.status(201).json({ project: created });
    } catch (err) {
      next(err);
    }
  });

  router.put('/projects/:id', requireAdmin, async (req, res, next) => {
    try {
      const id = req.params.id;
      const title = asTrimmedString(req.body?.title, 120);
      const description = asTrimmedString(req.body?.description, 1500);
      const category = asTrimmedString(req.body?.category, 60) || 'Web Development';

      if (!title || title.length < 2) {
        res.status(400).json({ error: 'Project title is required (min 2 characters).' });
        return;
      }
      if (!description || description.length < 10) {
        res.status(400).json({ error: 'Project description is required (min 10 characters).' });
        return;
      }

      const rawTech = req.body?.technologies;
      const technologies = Array.isArray(rawTech)
        ? rawTech
            .filter((t): t is string => typeof t === 'string')
            .map((t) => t.trim())
            .filter(Boolean)
            .slice(0, 12)
        : [];
      if (technologies.length === 0) {
        res.status(400).json({ error: 'Include at least one technology.' });
        return;
      }

      const rawFeatures = req.body?.features;
      const features = Array.isArray(rawFeatures)
        ? rawFeatures
            .filter((f): f is string => typeof f === 'string')
            .map((f) => f.trim().slice(0, 200))
            .filter(Boolean)
            .slice(0, 8)
        : [];

      const githubUrl = sanitizeSafeUrl(req.body?.githubUrl);
      if (githubUrl === null) {
        res.status(400).json({ error: 'GitHub URL must be a valid http(s) link.' });
        return;
      }
      const liveUrl = sanitizeSafeUrl(req.body?.liveUrl);
      if (liveUrl === null) {
        res.status(400).json({ error: 'Live URL must be a valid http(s) link.' });
        return;
      }
      const previewImage = sanitizeSafeUrl(req.body?.previewImage, true);
      if (previewImage === null) {
        res.status(400).json({ error: 'Preview image must be a valid http(s) URL or local asset path.' });
        return;
      }

      const updated = await dbStore.updateProject(id, {
        title,
        description,
        features,
        technologies,
        githubUrl,
        liveUrl,
        previewImage,
        category,
        featured: Boolean(req.body?.featured),
        isSample: Boolean(req.body?.isSample),
      });

      if (!updated) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      res.json({ project: updated });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/projects/:id', requireAdmin, async (req, res, next) => {
    try {
      const deleted = await dbStore.deleteProject(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  // --- Protected Admin Contact Inbox ---
  router.get('/contact', requireAdmin, async (_req, res, next) => {
    try {
      const messages = await dbStore.listMessages();
      res.json({ messages });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/contact/:id/read', requireAdmin, async (req, res, next) => {
    try {
      const status = req.body?.status === 'read' ? 'read' : 'unread';
      const updated = await dbStore.updateMessageStatus(req.params.id, status);
      if (!updated) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      res.json({ message: updated });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/contact/:id', requireAdmin, async (req, res, next) => {
    try {
      const deleted = await dbStore.deleteMessage(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Message not found.' });
        return;
      }
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  // --- Protected Admin Portfolio Content Editor ---
  router.put('/portfolio', requireAdmin, async (req, res, next) => {
    try {
      const body = req.body as Partial<PortfolioContent> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Invalid portfolio content payload.' });
        return;
      }

      const aboutBio = asTrimmedString(body.aboutBio, 2000);
      const careerObjective = asTrimmedString(body.careerObjective, 1000);
      if (!aboutBio || !careerObjective) {
        res.status(400).json({ error: 'About bio and career objective are required.' });
        return;
      }

      const profileImageUrl = sanitizeSafeUrl(body.profileImageUrl, true);
      if (profileImageUrl === null) {
        res.status(400).json({ error: 'Profile image URL must be a valid http(s) URL or asset path.' });
        return;
      }

      const github = sanitizeSafeUrl(body.socialLinks?.github);
      const linkedin = sanitizeSafeUrl(body.socialLinks?.linkedin);
      if (github === null || linkedin === null) {
        res.status(400).json({ error: 'Social links must be valid http(s) URLs.' });
        return;
      }
      const rawEmail = asTrimmedString(body.socialLinks?.email ?? '', 160) ?? '';
      if (rawEmail && !EMAIL_REGEX.test(rawEmail)) {
        res.status(400).json({ error: 'Social email address is invalid.' });
        return;
      }

      const sanitized: PortfolioContent = {
        aboutBio,
        careerObjective,
        profileImageUrl: profileImageUrl || '/src/assets/images/simsi_profile_visual_1795931339529.jpg',
        education: {
          institution: asTrimmedString(body.education?.institution, 120) || 'KRCE',
          degree: asTrimmedString(body.education?.degree, 120) || 'B.Tech Information Technology',
          period: asTrimmedString(body.education?.period, 80) || 'Currently Pursuing',
          status: asTrimmedString(body.education?.status, 80) || 'Undergraduate Student',
          highlights: asTrimmedString(body.education?.highlights ?? '', 600) || '',
        },
        socialLinks: {
          email: rawEmail,
          github,
          linkedin,
        },
        skills: Array.isArray(body.skills)
          ? body.skills.slice(0, 24).map((s) => ({
              id: String(s.id || ''),
              name: String(s.name || '').trim().slice(0, 60),
              category: String(s.category || '').trim().slice(0, 60),
              level:
                s.level === 'Foundational' || s.level === 'Practicing' || s.level === 'Learning'
                  ? s.level
                  : 'Learning',
              description: String(s.description || '').trim().slice(0, 300),
            }))
          : [],
        swocAnalysis: {
          strengths: Array.isArray(body.swocAnalysis?.strengths)
            ? body.swocAnalysis.strengths.map((s) => String(s || '').trim().slice(0, 300)).filter(Boolean).slice(0, 10)
            : [],
          weaknesses: Array.isArray(body.swocAnalysis?.weaknesses)
            ? body.swocAnalysis.weaknesses.map((s) => String(s || '').trim().slice(0, 300)).filter(Boolean).slice(0, 10)
            : [],
          opportunities: Array.isArray(body.swocAnalysis?.opportunities)
            ? body.swocAnalysis.opportunities.map((s) => String(s || '').trim().slice(0, 300)).filter(Boolean).slice(0, 10)
            : [],
          challenges: Array.isArray(body.swocAnalysis?.challenges)
            ? body.swocAnalysis.challenges.map((s) => String(s || '').trim().slice(0, 300)).filter(Boolean).slice(0, 10)
            : [],
        },
        internships: Array.isArray(body.internships)
          ? body.internships.slice(0, 20).map((item) => ({
              id: String(item.id || ''),
              role: String(item.role || '').trim().slice(0, 140),
              organization: String(item.organization || '').trim().slice(0, 140),
              duration: String(item.duration || '').trim().slice(0, 80),
              status:
                item.status === 'offer' || item.status === 'completed' || item.status === 'placeholder'
                  ? item.status
                  : 'placeholder',
              description: String(item.description || '').trim().slice(0, 800),
              isPlaceholder: Boolean(item.isPlaceholder),
            }))
          : [],
        certifications: Array.isArray(body.certifications)
          ? body.certifications.slice(0, 20).map((item) => ({
              id: String(item.id || ''),
              title: String(item.title || '').trim().slice(0, 140),
              issuer: String(item.issuer || '').trim().slice(0, 140),
              date: String(item.date || '').trim().slice(0, 80),
              credentialUrl: sanitizeSafeUrl(item.credentialUrl) || '',
              isPlaceholder: Boolean(item.isPlaceholder),
            }))
          : [],
        achievements: Array.isArray(body.achievements)
          ? body.achievements.slice(0, 20).map((item) => ({
              id: String(item.id || ''),
              title: String(item.title || '').trim().slice(0, 140),
              context: String(item.context || '').trim().slice(0, 140),
              date: String(item.date || '').trim().slice(0, 80),
              description: String(item.description || '').trim().slice(0, 800),
              isPlaceholder: Boolean(item.isPlaceholder),
            }))
          : [],
        workshops: Array.isArray(body.workshops)
          ? body.workshops.slice(0, 20).map((item) => ({
              id: String(item.id || ''),
              title: String(item.title || '').trim().slice(0, 140),
              organizer: String(item.organizer || '').trim().slice(0, 140),
              date: String(item.date || '').trim().slice(0, 80),
              topics: String(item.topics || '').trim().slice(0, 500),
              isPlaceholder: Boolean(item.isPlaceholder),
            }))
          : [],
      };

      const saved = await dbStore.updatePortfolioContent(sanitized);
      res.json({ content: saved });
    } catch (err) {
      next(err);
    }
  });

  // --- Protected Admin Resume Upload & Delete ---
  router.post(
    '/resume/upload',
    requireAdmin,
    upload.single('resume'),
    async (req, res, next) => {
      try {
        const file = req.file;
        if (!file) {
          res.status(400).json({ error: 'Please select a PDF file to upload.' });
          return;
        }

        // Verify genuine PDF header bytes (%PDF-)
        const header = file.buffer.subarray(0, 5).toString('ascii');
        if (file.mimetype !== 'application/pdf' || header !== '%PDF-') {
          res.status(400).json({ error: 'Only valid PDF documents are accepted.' });
          return;
        }

        const safeOriginal = (file.originalname || 'Simsi_Resume.pdf')
          .replace(/[^a-zA-Z0-9._-]/g, '_')
          .slice(0, 100);
        const finalName = safeOriginal.toLowerCase().endsWith('.pdf')
          ? safeOriginal
          : `${safeOriginal}.pdf`;

        const status = await dbStore.saveResumeFile(finalName, file.buffer);
        res.status(201).json(status);
      } catch (err) {
        next(err);
      }
    }
  );

  router.delete('/resume', requireAdmin, async (_req, res, next) => {
    try {
      await dbStore.deleteResumeFile();
      res.json({ available: false });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
