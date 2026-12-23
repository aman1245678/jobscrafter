import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { PrismaClient, UserRole } from '@prisma/client';
import { AuthRequest, optionalAuth, requireAdmin, requireAuth, signToken } from './middleware/auth';
import { attachWebSocketServer, pushToUser } from './realtime/wsServer';
import { computeAtsScore } from './utils/atsScorer';
import {
  notifyAuthOtp,
  notifyInterviewBoth,
  notifyNewApplicationBoth,
  notifyShortlistBoth,
  notifyWelcome,
  sendEmail,
  wrapEmailHtml,
} from './services/notifyService';

const app = express();
const prisma = new PrismaClient();
const PORT = Number(process.env.PORT || 5000);

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);
app.use(express.json());

const userPublicSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  location: true,
  roleTitle: true,
  avatarUrl: true,
  profileComplete: true,
  isVerified: true,
  isSuspended: true,
  username: true,
  isPublicPortfolio: true,
  portfolioTheme: true,
  headline: true,
  linkedinUrl: true,
  githubUrl: true,
  websiteUrl: true,
  resumeJson: true,
  summary: true,
  education: true,
  experience: true,
  expectedSalary: true,
  skills: true,
  languages: true,
  projects: true,
  companyName: true,
  companyIndustry: true,
  companyWebsite: true,
  companyAbout: true,
  hiringPlan: true,
  createdAt: true,
};

// ================= HEALTH =================
app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({ status: 'ok', database: 'connected', service: 'jobscrafter-backend' });
  } catch {
    return res.json({ status: 'ok', database: 'disconnected', service: 'jobscrafter-backend' });
  }
});

// Quick ZeptoMail live test endpoint
app.post('/api/test-email', async (req, res) => {
  const to = String(req.body.to || '').trim();
  if (!to) return res.status(400).json({ error: 'Provide { "to": "your@email.com" }' });
  const status = await sendEmail(
    to,
    'Jobscrafter ZeptoMail Live Test ✓',
    wrapEmailHtml(
      'ZeptoMail Connected Successfully',
      '<p>Congratulations! Your <strong>Jobscrafter</strong> backend is now sending live emails via <strong>Zoho ZeptoMail (jobscrafter.in)</strong>.</p>',
    ),
  );
  return res.json({ to, status });
});

// ================= AUTH =================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone, password, role, companyName } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(409).json({ error: 'An account already exists with this email' });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const userRole =
      role === 'EMPLOYER'
        ? UserRole.EMPLOYER
        : role === 'ADMIN'
          ? UserRole.ADMIN
          : UserRole.CANDIDATE;
    const user = await prisma.user.create({
      data: {
        name: String(name).trim(),
        email: normalizedEmail,
        phone: phone ? String(phone).trim() : null,
        passwordHash,
        role: userRole,
        companyName: userRole === UserRole.EMPLOYER ? companyName || String(name).trim() : null,
      },
      select: userPublicSelect,
    });
    const token = signToken({ userId: user.id, role: user.role });
    notifyWelcome(user.name, user.email, user.role).catch(() => {});
    return res.status(201).json({ token, user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error while registering user' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email/Mobile and password are required' });
    }
    const identifier = String(email).trim().toLowerCase();
    const user = await prisma.user.findFirst({
      where: { OR: [{ email: identifier }, { phone: String(email).trim() }] },
    });
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });
    if (user.isSuspended) {
      return res.status(403).json({ error: 'Your account has been suspended by administrator' });
    }

    const ok = await bcrypt.compare(String(password), user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid email or password' });

    const token = signToken({ userId: user.id, role: user.role });
    const safeUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: userPublicSelect,
    });
    return res.json({ token, user: safeUser });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error while logging in' });
  }
});

app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: userPublicSelect,
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.json(user);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch current user' });
  }
});

// Email OTP store (Login, Signup & Password Reset via ZeptoMail)
const otpStore = new Map<string, { code: string; purpose: string; expiresAt: number }>();

app.post('/api/auth/send-otp', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const purpose = req.body.purpose === 'signup' ? 'signup' : 'login';
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email address is required' });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (purpose === 'login' && !existing) {
      return res.status(404).json({ error: 'No account found with this email' });
    }
    if (purpose === 'login' && existing?.isSuspended) {
      return res.status(403).json({ error: 'Your account has been suspended by administrator' });
    }
    if (purpose === 'signup' && existing) {
      return res.status(409).json({ error: 'An account already exists with this email' });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    otpStore.set(`${purpose}:${email}`, {
      code,
      purpose,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });
    const emailStatus = await notifyAuthOtp(email, code, purpose);
    return res.json({
      sent: true,
      emailStatus,
      message: `6-digit OTP sent to ${email}`,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to send OTP email' });
  }
});

app.post('/api/auth/verify-otp', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '').trim();
    const purpose = req.body.purpose === 'signup' ? 'signup' : 'login';
    const key = `${purpose}:${email}`;
    const entry = otpStore.get(key);

    if (!entry || entry.code !== otp || Date.now() > entry.expiresAt) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }
    otpStore.delete(key);

    if (purpose === 'login') {
      const user = await prisma.user.findUnique({
        where: { email },
        select: userPublicSelect,
      });
      if (!user) return res.status(404).json({ error: 'User not found' });
      const token = signToken({ userId: user.id, role: user.role });
      return res.json({ token, user });
    }

    // Signup verification -> create verified user in PostgreSQL + send Welcome email
    const { name, phone, password, role, companyName } = req.body;
    if (!name || !password || String(password).length < 6) {
      return res.status(400).json({ error: 'Name and 6+ char password are required' });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const userRole = role === 'EMPLOYER' ? UserRole.EMPLOYER : UserRole.CANDIDATE;
    const user = await prisma.user.create({
      data: {
        name: String(name).trim(),
        email,
        phone: phone ? String(phone).trim() : null,
        passwordHash,
        role: userRole,
        isVerified: true,
        companyName: userRole === UserRole.EMPLOYER ? companyName || String(name).trim() : null,
      },
      select: userPublicSelect,
    });
    const token = signToken({ userId: user.id, role: user.role });
    notifyWelcome(user.name, user.email, user.role).catch(() => {});
    return res.status(201).json({ token, user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'OTP verification failed' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!email) return res.status(400).json({ error: 'Email is required' });
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: 'No account found with this email' });
    const code = String(Math.floor(100000 + Math.random() * 900000));
    otpStore.set(`reset:${email}`, {
      code,
      purpose: 'reset',
      expiresAt: Date.now() + 10 * 60 * 1000,
    });
    const emailStatus = await notifyAuthOtp(email, code, 'reset');
    return res.json({
      sent: true,
      emailStatus,
      message: 'OTP sent to your registered email',
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to initiate password reset' });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '').trim();
    const newPassword = String(req.body.newPassword || '');
    if (!email || !otp || newPassword.length < 6) {
      return res.status(400).json({ error: 'Valid email, OTP, and 6+ char password required' });
    }
    const entry = otpStore.get(`reset:${email}`);
    if (!entry || entry.code !== otp || Date.now() > entry.expiresAt) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { email }, data: { passwordHash } });
    otpStore.delete(`reset:${email}`);
    return res.json({ reset: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to reset password' });
  }
});

app.post('/api/auth/change-password', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: 'Current password and 6+ char new password required' });
    }
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const ok = await bcrypt.compare(String(currentPassword), user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Current password is incorrect' });
    const passwordHash = await bcrypt.hash(String(newPassword), 10);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    return res.json({ changed: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to change password' });
  }
});

// Withdraw application (Candidate)
app.delete('/api/applications/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const appRec = await prisma.application.findUnique({ where: { id: String(req.params.id) } });
    if (!appRec || appRec.candidateId !== req.user!.userId) {
      return res.status(404).json({ error: 'Application not found' });
    }
    await prisma.application.delete({ where: { id: appRec.id } });
    return res.json({ withdrawn: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to withdraw application' });
  }
});

// Candidate's upcoming interviews
app.get('/api/interviews', requireAuth, async (req: AuthRequest, res) => {
  try {
    const list = await prisma.application.findMany({
      where: { candidateId: req.user!.userId, status: 'Interview' },
      include: { job: true },
      orderBy: { updatedAt: 'desc' },
    });
    return res.json(list);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to load interviews' });
  }
});

// ================= PUBLIC SHAREABLE CANDIDATE PORTFOLIO (NO AUTH) =================
app.get('/api/portfolio/:username', async (req, res) => {
  try {
    const slug = String(req.params.username || '').trim().toLowerCase();
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ username: slug }, { id: slug }],
        isPublicPortfolio: true,
        isSuspended: false,
      },
      select: {
        id: true,
        name: true,
        username: true,
        roleTitle: true,
        headline: true,
        location: true,
        avatarUrl: true,
        isVerified: true,
        portfolioTheme: true,
        summary: true,
        education: true,
        experience: true,
        skills: true,
        languages: true,
        projects: true,
        linkedinUrl: true,
        githubUrl: true,
        websiteUrl: true,
        resumeJson: true,
        email: true,
      },
    });
    if (!user) return res.status(404).json({ error: 'Public portfolio not found' });
    return res.json(user);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to load public portfolio' });
  }
});

// Verified Hiring Companies directory
app.get('/api/companies', async (_req, res) => {
  try {
    const companies = await prisma.user.findMany({
      where: { role: UserRole.EMPLOYER, isSuspended: false },
      select: {
        id: true,
        companyName: true,
        companyIndustry: true,
        companyWebsite: true,
        companyAbout: true,
        location: true,
        isVerified: true,
        _count: { select: { postedJobs: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(companies);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to load companies' });
  }
});

// ================= JOBS =================
app.get('/api/jobs', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const { q, city, jobType, experience, status, category, employerId } = req.query;
    const where: Record<string, unknown> = {};
    if (status && status !== 'All') where.status = String(status);
    if (employerId) where.employerId = String(employerId);
    if (city && city !== 'All Cities') {
      where.location = { contains: String(city), mode: 'insensitive' };
    }
    if (jobType) where.jobType = String(jobType);
    if (experience) where.experience = String(experience);
    if (category) where.category = { contains: String(category), mode: 'insensitive' };
    if (q) {
      where.OR = [
        { title: { contains: String(q), mode: 'insensitive' } },
        { company: { contains: String(q), mode: 'insensitive' } },
        { category: { contains: String(q), mode: 'insensitive' } },
      ];
    }

    const jobs = await prisma.job.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { applications: true } } },
    });
    return res.json(jobs);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to load jobs' });
  }
});

app.get('/api/jobs/:id', async (req, res) => {
  try {
    const job = await prisma.job.findUnique({
      where: { id: String(req.params.id) },
      include: { _count: { select: { applications: true } } },
    });
    if (!job) return res.status(404).json({ error: 'Job not found' });
    return res.json(job);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch job' });
  }
});

app.post('/api/jobs', requireAuth, async (req: AuthRequest, res) => {
  try {
    const {
      title,
      company,
      salary,
      location,
      jobType,
      experience,
      category,
      vacancies,
      status,
      description,
      requirements,
    } = req.body;
    if (!title) return res.status(400).json({ error: 'Job title is required' });

    const employer = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    const companyLabel = company || employer?.companyName || 'Jobscrafter Partner';
    const job = await prisma.job.create({
      data: {
        title,
        company: companyLabel,
        logoText: companyLabel.slice(0, 2).toUpperCase(),
        logoBg: '#2563EB',
        salary: salary || '₹12,000 – ₹22,000 / month',
        city: (location || 'Patna').split(',')[0].trim(),
        location: location || 'Patna, Bihar',
        jobType: jobType || 'Full-time',
        experience: experience || 'Fresher',
        category: category || 'General',
        vacancies: Number(vacancies || 5),
        status: status || 'Active',
        description: Array.isArray(description) ? description : [String(description || '')],
        requirements: Array.isArray(requirements) ? requirements : [String(requirements || '')],
        employerId: req.user!.userId,
      },
      include: { _count: { select: { applications: true } } },
    });
    return res.status(201).json(job);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to create job' });
  }
});

app.patch('/api/jobs/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const allowed = [
      'title',
      'salary',
      'location',
      'city',
      'jobType',
      'experience',
      'category',
      'vacancies',
      'status',
      'description',
      'requirements',
    ];
    const data: Record<string, unknown> = {};
    for (const k of allowed) {
      if (req.body[k] !== undefined) data[k] = req.body[k];
    }
    const updated = await prisma.job.update({
      where: { id: String(req.params.id) },
      data,
      include: { _count: { select: { applications: true } } },
    });
    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to update job' });
  }
});

app.delete('/api/jobs/:id', requireAuth, async (req, res) => {
  try {
    await prisma.job.delete({ where: { id: String(req.params.id) } });
    return res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to delete job' });
  }
});

// ================= APPLY & SAVE =================
app.post('/api/jobs/:id/apply', requireAuth, async (req: AuthRequest, res) => {
  try {
    const jobId = String(req.params.id);
    const appRecord = await prisma.application.upsert({
      where: {
        jobId_candidateId: { jobId, candidateId: req.user!.userId },
      },
      update: {},
      create: {
        jobId,
        candidateId: req.user!.userId,
        status: 'Under Review',
      },
      include: {
        job: { include: { employer: { select: userPublicSelect } } },
        candidate: { select: userPublicSelect },
      },
    });

    // Notify BOTH Candidate & Employer (In-App + WebSocket + Email + SMS)
    const [candNote, empNote] = await Promise.all([
      prisma.notification.create({
        data: {
          userId: appRecord.candidateId,
          title: `Application Submitted — ${appRecord.job.title}`,
          body: `You applied for ${appRecord.job.title} at ${appRecord.job.company}.`,
          type: 'status',
        },
      }),
      prisma.notification.create({
        data: {
          userId: appRecord.job.employerId,
          title: `New Applicant — ${appRecord.candidate.name}`,
          body: `${appRecord.candidate.name} applied for ${appRecord.job.title}.`,
          type: 'alert',
        },
      }),
    ]);
    pushToUser(appRecord.candidateId, 'notification:new', candNote);
    pushToUser(appRecord.job.employerId, 'notification:new', empNote);

    const delivery = await notifyNewApplicationBoth({
      jobTitle: appRecord.job.title,
      companyName: appRecord.job.company,
      candidateName: appRecord.candidate.name,
      candidateEmail: appRecord.candidate.email,
      candidatePhone: appRecord.candidate.phone,
      employerName: appRecord.job.employer.companyName || appRecord.job.employer.name,
      employerEmail: appRecord.job.employer.email,
    });

    return res.status(201).json({ ...appRecord, delivery });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to apply for job' });
  }
});

app.post('/api/jobs/:id/save', requireAuth, async (req: AuthRequest, res) => {
  try {
    const key = { jobId: String(req.params.id), candidateId: req.user!.userId };
    const existing = await prisma.savedJob.findUnique({ where: { jobId_candidateId: key } });
    if (existing) {
      await prisma.savedJob.delete({ where: { id: existing.id } });
      return res.json({ saved: false, jobId: key.jobId });
    }
    await prisma.savedJob.create({ data: key });
    return res.json({ saved: true, jobId: key.jobId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to toggle save' });
  }
});

app.get('/api/saved-jobs', requireAuth, async (req: AuthRequest, res) => {
  try {
    const saved = await prisma.savedJob.findMany({
      where: { candidateId: req.user!.userId },
      include: { job: true },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(saved);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch saved jobs' });
  }
});

// ================= APPLICATIONS =================
app.get('/api/applications', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.user!.role === 'EMPLOYER') {
      const apps = await prisma.application.findMany({
        where: { job: { employerId: req.user!.userId } },
        include: {
          job: true,
          candidate: { select: userPublicSelect },
        },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(apps);
    }
    const apps = await prisma.application.findMany({
      where: { candidateId: req.user!.userId },
      include: { job: true },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(apps);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to load applications' });
  }
});

app.patch('/api/applications/:id/status', requireAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await prisma.application.update({
      where: { id: String(req.params.id) },
      data: { status },
      include: {
        job: { include: { employer: { select: userPublicSelect } } },
        candidate: { select: userPublicSelect },
      },
    });
    const candNote = await prisma.notification.create({
      data: {
        userId: updated.candidateId,
        title: `Application ${status} — ${updated.job.title}`,
        body: `Your application at ${updated.job.company} is now marked as ${status}.`,
        type: 'status',
      },
    });
    pushToUser(updated.candidateId, 'notification:new', candNote);
    pushToUser(updated.candidateId, 'application:updated', {
      id: updated.id,
      status: updated.status,
      jobTitle: updated.job.title,
    });

    let delivery = null;
    if (status === 'Shortlisted') {
      const empNote = await prisma.notification.create({
        data: {
          userId: updated.job.employerId,
          title: `Candidate Shortlisted — ${updated.candidate.name}`,
          body: `${updated.candidate.name} was shortlisted for ${updated.job.title}.`,
          type: 'status',
        },
      });
      pushToUser(updated.job.employerId, 'notification:new', empNote);

      delivery = await notifyShortlistBoth({
        jobTitle: updated.job.title,
        companyName: updated.job.company,
        candidateName: updated.candidate.name,
        candidateEmail: updated.candidate.email,
        candidatePhone: updated.candidate.phone,
        employerName: updated.job.employer.companyName || updated.job.employer.name,
        employerEmail: updated.job.employer.email,
      });
    }

    return res.json({ ...updated, delivery });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to update status' });
  }
});

// ================= ATS RESUME SCORING & AUTO-SHORTLISTING =================
app.get('/api/jobs/:id/ats-rank', requireAuth, async (req, res) => {
  try {
    const job = await prisma.job.findUnique({ where: { id: String(req.params.id) } });
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const apps = await prisma.application.findMany({
      where: { jobId: job.id },
      include: { candidate: { select: userPublicSelect } },
    });

    const ranked = apps
      .map((a) => ({
        applicationId: a.id,
        status: a.status,
        appliedAt: a.createdAt,
        candidate: a.candidate,
        ats: computeAtsScore({
          candidateSkills: a.candidate.skills,
          candidateExperience: a.candidate.experience,
          candidateLocation: a.candidate.location,
          candidateSummary: a.candidate.summary,
          candidateEducation: a.candidate.education,
          jobTitle: job.title,
          jobCity: job.city,
          jobExperience: job.experience,
          jobDescription: job.description,
          jobRequirements: job.requirements,
        }),
      }))
      .sort((x, y) => y.ats.score - x.ats.score);

    return res.json({ jobId: job.id, jobTitle: job.title, total: ranked.length, ranked });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to rank resumes' });
  }
});

app.post('/api/jobs/:id/auto-shortlist', requireAuth, async (req, res) => {
  try {
    const minScore = Number(req.body.minScore ?? 75);
    const job = await prisma.job.findUnique({
      where: { id: String(req.params.id) },
      include: { employer: { select: userPublicSelect } },
    });
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const apps = await prisma.application.findMany({
      where: { jobId: job.id, status: 'Under Review' },
      include: { candidate: { select: userPublicSelect } },
    });

    const shortlistedIds: string[] = [];
    const deliveries: Array<Record<string, unknown>> = [];
    for (const a of apps) {
      const ats = computeAtsScore({
        candidateSkills: a.candidate.skills,
        candidateExperience: a.candidate.experience,
        candidateLocation: a.candidate.location,
        candidateSummary: a.candidate.summary,
        candidateEducation: a.candidate.education,
        jobTitle: job.title,
        jobCity: job.city,
        jobExperience: job.experience,
        jobDescription: job.description,
        jobRequirements: job.requirements,
      });
      if (ats.score >= minScore) {
        await prisma.application.update({
          where: { id: a.id },
          data: { status: 'Shortlisted' },
        });
        const candNote = await prisma.notification.create({
          data: {
            userId: a.candidateId,
            title: `Auto-Shortlisted (${ats.score}% ATS Match) — ${job.title}`,
            body: `Your resume matched ${ats.score}% for ${job.title} at ${job.company} and was shortlisted!`,
            type: 'status',
          },
        });
        const empNote = await prisma.notification.create({
          data: {
            userId: job.employerId,
            title: `Auto-Shortlisted: ${a.candidate.name} (${ats.score}%)`,
            body: `${a.candidate.name} met your ${minScore}% ATS threshold for ${job.title}.`,
            type: 'status',
          },
        });
        pushToUser(a.candidateId, 'notification:new', candNote);
        pushToUser(job.employerId, 'notification:new', empNote);
        pushToUser(a.candidateId, 'application:updated', {
          id: a.id,
          status: 'Shortlisted',
          score: ats.score,
        });

        const delivery = await notifyShortlistBoth({
          jobTitle: job.title,
          companyName: job.company,
          atsScore: ats.score,
          candidateName: a.candidate.name,
          candidateEmail: a.candidate.email,
          candidatePhone: a.candidate.phone,
          employerName: job.employer.companyName || job.employer.name,
          employerEmail: job.employer.email,
        });
        deliveries.push({ candidate: a.candidate.name, score: ats.score, ...delivery });
        shortlistedIds.push(a.id);
      }
    }

    return res.json({
      minScore,
      shortlistedCount: shortlistedIds.length,
      shortlistedIds,
      deliveries,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to auto-shortlist candidates' });
  }
});

app.get('/api/jobs/:id/my-match', requireAuth, async (req: AuthRequest, res) => {
  try {
    const [job, user] = await Promise.all([
      prisma.job.findUnique({ where: { id: String(req.params.id) } }),
      prisma.user.findUnique({ where: { id: req.user!.userId }, select: userPublicSelect }),
    ]);
    if (!job || !user) return res.status(404).json({ error: 'Job or user not found' });

    const ats = computeAtsScore({
      candidateSkills: user.skills,
      candidateExperience: user.experience,
      candidateLocation: user.location,
      candidateSummary: user.summary,
      candidateEducation: user.education,
      jobTitle: job.title,
      jobCity: job.city,
      jobExperience: job.experience,
      jobDescription: job.description,
      jobRequirements: job.requirements,
    });
    return res.json(ats);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to compute ATS match' });
  }
});

// ================= CANDIDATES (EMPLOYER VIEW) =================
app.get('/api/candidates', optionalAuth, async (_req, res) => {
  try {
    const candidates = await prisma.user.findMany({
      where: { role: UserRole.CANDIDATE },
      select: userPublicSelect,
      orderBy: { createdAt: 'desc' },
    });
    return res.json(candidates);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to load candidates' });
  }
});

app.get('/api/candidates/:id', optionalAuth, async (req, res) => {
  try {
    const candidate = await prisma.user.findUnique({
      where: { id: String(req.params.id) },
      select: userPublicSelect,
    });
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });
    return res.json(candidate);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to load candidate profile' });
  }
});

// ================= PROFILE, RESUME & PLANS =================
app.get('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: userPublicSelect,
    });
    return res.json(user);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

app.patch('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const allowed = [
      'name',
      'phone',
      'location',
      'roleTitle',
      'username',
      'isPublicPortfolio',
      'portfolioTheme',
      'headline',
      'linkedinUrl',
      'githubUrl',
      'websiteUrl',
      'resumeJson',
      'summary',
      'education',
      'experience',
      'expectedSalary',
      'skills',
      'languages',
      'projects',
      'companyName',
      'companyIndustry',
      'companyWebsite',
      'companyAbout',
      'hiringPlan',
    ];
    const data: Record<string, unknown> = {};
    for (const k of allowed) {
      if (req.body[k] !== undefined) data[k] = req.body[k];
    }
    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data,
      select: userPublicSelect,
    });
    return res.json(user);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to update profile' });
  }
});

app.post('/api/plans/subscribe', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { plan } = req.body;
    if (!plan) return res.status(400).json({ error: 'Plan name is required' });
    const user = await prisma.user.update({
      where: { id: req.user!.userId },
      data: { hiringPlan: String(plan) },
      select: userPublicSelect,
    });
    return res.json({ subscribed: true, plan: user.hiringPlan, user });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to update plan' });
  }
});

// ================= DASHBOARD STATS =================
app.get('/api/dashboard/candidate', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.userId;
    const [applied, shortlisted, interview, saved] = await Promise.all([
      prisma.application.count({ where: { candidateId: userId } }),
      prisma.application.count({ where: { candidateId: userId, status: 'Shortlisted' } }),
      prisma.application.count({ where: { candidateId: userId, status: 'Interview' } }),
      prisma.savedJob.count({ where: { candidateId: userId } }),
    ]);
    return res.json({ applied, shortlisted, interview, saved });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch candidate stats' });
  }
});

app.get('/api/dashboard/employer', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.userId;
    const [totalJobs, applications, shortlisted, hired] = await Promise.all([
      prisma.job.count({ where: { employerId: userId } }),
      prisma.application.count({ where: { job: { employerId: userId } } }),
      prisma.application.count({
        where: { job: { employerId: userId }, status: 'Shortlisted' },
      }),
      prisma.application.count({ where: { job: { employerId: userId }, status: 'Hired' } }),
    ]);
    return res.json({ totalJobs, applications, shortlisted, hired });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch employer stats' });
  }
});

// ================= INTERVIEW SCHEDULING =================
app.patch('/api/applications/:id/interview', requireAuth, async (req, res) => {
  try {
    const { interviewDate, interviewMode, interviewNote } = req.body;
    const updated = await prisma.application.update({
      where: { id: String(req.params.id) },
      data: {
        status: 'Interview',
        interviewDate: String(interviewDate || ''),
        interviewMode: String(interviewMode || 'In-Person'),
        interviewNote: String(interviewNote || ''),
      },
      include: {
        job: { include: { employer: { select: userPublicSelect } } },
        candidate: { select: userPublicSelect },
      },
    });
    const [candNote, empNote] = await Promise.all([
      prisma.notification.create({
        data: {
          userId: updated.candidateId,
          title: `Interview Scheduled — ${updated.job.title}`,
          body: `Your ${updated.interviewMode} interview with ${updated.job.company} is set for ${updated.interviewDate}.`,
          type: 'interview',
        },
      }),
      prisma.notification.create({
        data: {
          userId: updated.job.employerId,
          title: `Interview Confirmed — ${updated.candidate.name}`,
          body: `${updated.interviewMode} interview with ${updated.candidate.name} on ${updated.interviewDate}.`,
          type: 'interview',
        },
      }),
    ]);
    pushToUser(updated.candidateId, 'notification:new', candNote);
    pushToUser(updated.job.employerId, 'notification:new', empNote);
    pushToUser(updated.candidateId, 'application:updated', {
      id: updated.id,
      status: 'Interview',
      interviewDate: updated.interviewDate,
    });

    const delivery = await notifyInterviewBoth({
      jobTitle: updated.job.title,
      companyName: updated.job.company,
      candidateName: updated.candidate.name,
      candidateEmail: updated.candidate.email,
      candidatePhone: updated.candidate.phone,
      employerName: updated.job.employer.companyName || updated.job.employer.name,
      employerEmail: updated.job.employer.email,
      date: updated.interviewDate || '',
      mode: updated.interviewMode || 'In-Person',
      note: updated.interviewNote || '',
    });
    return res.json({ ...updated, delivery });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to schedule interview' });
  }
});

// ================= MESSAGES (CHAT) =================
app.get('/api/messages', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.userId;
    const messages = await prisma.message.findMany({
      where: { OR: [{ senderId: uid }, { receiverId: uid }] },
      include: {
        sender: { select: { id: true, name: true, role: true, companyName: true } },
        receiver: { select: { id: true, name: true, role: true, companyName: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
    return res.json(messages);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

app.post('/api/messages', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { receiverId, content } = req.body;
    if (!receiverId || !content) {
      return res.status(400).json({ error: 'receiverId and content are required' });
    }
    const msg = await prisma.message.create({
      data: {
        senderId: req.user!.userId,
        receiverId: String(receiverId),
        content: String(content),
      },
      include: {
        sender: { select: { id: true, name: true, companyName: true, role: true } },
      },
    });
    pushToUser(String(receiverId), 'chat:new', msg);
    pushToUser(req.user!.userId, 'chat:new', msg);
    return res.status(201).json(msg);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to send message' });
  }
});

// ================= NOTIFICATIONS =================
app.get('/api/notifications', requireAuth, async (req: AuthRequest, res) => {
  try {
    const list = await prisma.notification.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(list);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

app.patch('/api/notifications/read-all', requireAuth, async (req: AuthRequest, res) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.userId, isRead: false },
      data: { isRead: true },
    });
    return res.json({ updated: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to mark notifications read' });
  }
});

// ================= SUPPORT TICKETS =================
app.post('/api/tickets', optionalAuth, async (req, res) => {
  try {
    const { subject, message, userEmail, category } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ error: 'Subject and message are required' });
    }
    const ticket = await prisma.supportTicket.create({
      data: {
        subject: String(subject),
        message: String(message),
        userEmail: String(userEmail || 'guest@jobscrafter.com'),
        category: String(category || 'General'),
      },
    });
    return res.status(201).json(ticket);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to create ticket' });
  }
});

// ================= ADMIN PANEL APIs =================
app.get('/api/admin/stats', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const [totalUsers, totalEmployers, totalJobs, pendingJobs, totalApplications, openTickets] =
      await Promise.all([
        prisma.user.count({ where: { role: UserRole.CANDIDATE } }),
        prisma.user.count({ where: { role: UserRole.EMPLOYER } }),
        prisma.job.count(),
        prisma.job.count({ where: { isApproved: false } }),
        prisma.application.count(),
        prisma.supportTicket.count({ where: { status: 'Open' } }),
      ]);
    return res.json({
      totalUsers,
      totalEmployers,
      totalJobs,
      pendingJobs,
      totalApplications,
      openTickets,
      monthlyRevenue: totalEmployers * 1999,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch admin stats' });
  }
});

app.get('/api/admin/users', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: userPublicSelect,
      orderBy: { createdAt: 'desc' },
    });
    return res.json(users);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.patch('/api/admin/users/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { isVerified, isSuspended, role } = req.body;
    const data: Record<string, unknown> = {};
    if (isVerified !== undefined) data.isVerified = Boolean(isVerified);
    if (isSuspended !== undefined) data.isSuspended = Boolean(isSuspended);
    if (role !== undefined) data.role = role;
    const user = await prisma.user.update({
      where: { id: String(req.params.id) },
      data,
      select: userPublicSelect,
    });
    return res.json(user);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to update user' });
  }
});

app.delete('/api/admin/users/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: String(req.params.id) } });
    return res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to delete user' });
  }
});

app.patch('/api/admin/jobs/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { isApproved, isFeatured, status } = req.body;
    const data: Record<string, unknown> = {};
    if (isApproved !== undefined) data.isApproved = Boolean(isApproved);
    if (isFeatured !== undefined) data.isFeatured = Boolean(isFeatured);
    if (status !== undefined) data.status = String(status);
    const job = await prisma.job.update({
      where: { id: String(req.params.id) },
      data,
    });
    return res.json(job);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to moderate job' });
  }
});

app.get('/api/admin/tickets', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const tickets = await prisma.supportTicket.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return res.json(tickets);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

app.patch('/api/admin/tickets/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const ticket = await prisma.supportTicket.update({
      where: { id: String(req.params.id) },
      data: { status: String(req.body.status || 'Resolved') },
    });
    return res.json(ticket);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to update ticket' });
  }
});

app.get('/api/admin/settings', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const settings = await prisma.platformSetting.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default' },
    });
    return res.json(settings);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to load settings' });
  }
});

app.patch('/api/admin/settings', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { siteName, supportEmail, autoApproveJobs, maintenanceMode, jobExpiryDays } = req.body;
    const settings = await prisma.platformSetting.upsert({
      where: { id: 'default' },
      update: {
        ...(siteName !== undefined && { siteName: String(siteName) }),
        ...(supportEmail !== undefined && { supportEmail: String(supportEmail) }),
        ...(autoApproveJobs !== undefined && { autoApproveJobs: Boolean(autoApproveJobs) }),
        ...(maintenanceMode !== undefined && { maintenanceMode: Boolean(maintenanceMode) }),
        ...(jobExpiryDays !== undefined && { jobExpiryDays: Number(jobExpiryDays) }),
      },
      create: { id: 'default' },
    });
    return res.json(settings);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to save settings' });
  }
});

const server = http.createServer(app);
attachWebSocketServer(server, prisma);

server.listen(PORT, () => {
  console.log(`Jobscrafter HTTP + WebSocket API running on http://localhost:${PORT} (ws://localhost:${PORT}/ws)`);
});
