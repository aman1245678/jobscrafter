'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  MapPin,
  CheckCircle2,
  Share2,
  Mail,
  ExternalLink,
  Briefcase,
  GraduationCap,
  Code2,
  Linkedin,
  Github,
  Globe,
} from 'lucide-react';
import { api } from '@/lib/api';

interface PublicPortfolioData {
  name: string;
  username: string;
  headline: string;
  location: string;
  email: string;
  portfolioTheme: string;
  summary: string;
  education: string;
  experience: string;
  skills: string[];
  linkedinUrl?: string;
  githubUrl?: string;
  websiteUrl?: string;
  projects: Array<{ id: string; title: string; stack: string; link?: string; desc: string }>;
}

const FALLBACK_PORTFOLIO: PublicPortfolioData = {
  name: 'Deepak Yadav',
  username: 'deepak-yadav',
  headline: 'Full-Stack Developer & Operations Specialist',
  location: 'Patna, Bihar',
  email: 'deepak@yopmail.com',
  portfolioTheme: 'royal',
  summary:
    'Results-driven professional with proven experience in retail operations, customer handling, and modern software tools. Passionate about building reliable digital workflows.',
  education: 'Bachelor of Commerce (B.Com) — Patna University (2024)',
  experience: 'Retail Sales & Operations Associate at Reliance Retail (Jan 2025 – Present)',
  skills: ['Communication', 'Customer Handling', 'MS Excel', 'Two-wheeler Driving', 'CRM & Billing'],
  linkedinUrl: 'https://linkedin.com/in/deepak-yadav',
  githubUrl: 'https://github.com/deepak-yadav',
  websiteUrl: 'https://jobscrafter.in',
  projects: [
    {
      id: 'p1',
      title: 'Store Inventory & Billing Tracker',
      stack: 'React, SQL, Excel',
      link: 'https://jobscrafter.in',
      desc: 'Automated daily stock tracker that reduced inventory mismatch by 35%.',
    },
    {
      id: 'p2',
      title: 'Local Delivery Route Optimizer',
      stack: 'Flutter, Maps, Node.js',
      link: 'https://jobscrafter.in',
      desc: 'Multi-stop delivery planner built for hyperlocal Patna delivery teams.',
    },
  ],
};

export default function PublicPortfolioPage() {
  const { username } = useParams<{ username: string }>();
  const [data, setData] = useState<PublicPortfolioData>(FALLBACK_PORTFOLIO);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const slug = String(username || '').toLowerCase();

    // 1. Check local preview saved by candidate
    if (typeof window !== 'undefined') {
      const local = localStorage.getItem(`jobscrafter_portfolio_${slug}`);
      if (local) {
        try {
          const parsed = JSON.parse(local) as Partial<PublicPortfolioData>;
          setData((prev) => ({ ...prev, ...parsed, username: slug }));
        } catch {
          // ignore
        }
      }
    }

    // 2. Fetch live public portfolio from PostgreSQL API (no auth required!)
    api
      .getPublicPortfolio(slug)
      .then((u) => {
        const resumeJson = u.resumeJson as Record<string, unknown> | undefined;
        const customProjects = Array.isArray(resumeJson?.portfolioProjects)
          ? (resumeJson.portfolioProjects as PublicPortfolioData['projects'])
          : FALLBACK_PORTFOLIO.projects;
        setData({
          name: String(u.name || FALLBACK_PORTFOLIO.name),
          username: String(u.username || slug),
          headline: String(u.headline || u.roleTitle || FALLBACK_PORTFOLIO.headline),
          location: String(u.location || 'Patna, Bihar'),
          email: String(u.email || ''),
          portfolioTheme: String(u.portfolioTheme || 'royal'),
          summary: String(u.summary || FALLBACK_PORTFOLIO.summary),
          education: String(u.education || FALLBACK_PORTFOLIO.education),
          experience: String(u.experience || FALLBACK_PORTFOLIO.experience),
          skills: Array.isArray(u.skills) && u.skills.length > 0 ? (u.skills as string[]) : FALLBACK_PORTFOLIO.skills,
          linkedinUrl: u.linkedinUrl ? String(u.linkedinUrl) : undefined,
          githubUrl: u.githubUrl ? String(u.githubUrl) : undefined,
          websiteUrl: u.websiteUrl ? String(u.websiteUrl) : undefined,
          projects: customProjects,
        });
      })
      .catch(() => {});
  }, [username]);

  const heroGradient =
    data.portfolioTheme === 'midnight'
      ? 'from-[#0f172a] via-[#1e293b] to-[#334155]'
      : data.portfolioTheme === 'emerald'
        ? 'from-[#064e3b] via-[#047857] to-[#059669]'
        : 'from-[#3b1278] via-[#5b1bc4] to-[#7c3aed]';

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f3fb]">
      {/* Minimal Public Top Bar */}
      <header className="bg-white/95 backdrop-blur border-b border-[#eae6f4] sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-13 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img src="/images/logo.png" alt="Jobscrafter" className="h-6 w-auto" />
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="px-3 py-1.5 rounded-lg border border-[#eae6f4] hover:border-[#6b21d6] text-[12px] font-semibold text-[#161326] flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#6b21d6]" />
              {copied ? 'Link Copied!' : 'Share Profile'}
            </button>
            <Link
              href="/resume-builder"
              className="px-3.5 py-1.5 rounded-lg bg-[#6b21d6] hover:bg-[#4c1d95] text-white text-[12px] font-semibold"
            >
              Create Yours Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className={`bg-gradient-to-r ${heroGradient} text-white`}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 flex flex-col md:flex-row items-center gap-6">
          <img
            src="/images/avatar_deepak.jpg"
            alt={data.name}
            className="w-28 h-28 rounded-2xl object-cover border-4 border-white/30 shadow-2xl shrink-0"
          />
          <div className="text-center md:text-left flex-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#dcfce7] text-[#16a34a] text-[11px] font-bold mb-2">
              <span className="w-2 h-2 rounded-full bg-[#16a34a]" /> Available for Hire
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center justify-center md:justify-start gap-2">
              {data.name}
              <CheckCircle2 className="w-5 h-5 text-[#facc15]" />
            </h1>
            <p className="text-[14.5px] text-white/90 font-medium mt-1">{data.headline}</p>
            <div className="mt-2.5 flex flex-wrap items-center justify-center md:justify-start gap-4 text-[12.5px] text-white/80">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {data.location}
              </span>
              {data.email && (
                <a href={`mailto:${data.email}`} className="flex items-center gap-1 hover:text-white">
                  <Mail className="w-3.5 h-3.5" /> {data.email}
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2 shrink-0">
            {data.email && (
              <a
                href={`mailto:${data.email}?subject=Hiring Inquiry via Jobscrafter`}
                className="px-5 py-2.5 rounded-xl bg-white text-[#161326] hover:bg-[#f3eeff] font-bold text-[13px] shadow"
              >
                Hire / Contact Me
              </a>
            )}
            {data.linkedinUrl && (
              <a
                href={data.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white"
                title="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            {data.githubUrl && (
              <a
                href={data.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white"
                title="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
            )}
            {data.websiteUrl && (
              <a
                href={data.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white"
                title="Website"
              >
                <Globe className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Portfolio Body */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* About & Skills */}
        <div className="grid md:grid-cols-12 gap-5">
          <div className="md:col-span-7 bg-white rounded-2xl border border-[#eae6f4] p-6">
            <h2 className="text-[15px] font-extrabold text-[#161326] mb-2">About Me</h2>
            <p className="text-[13.5px] text-[#4b4760] leading-relaxed">{data.summary}</p>
          </div>
          <div className="md:col-span-5 bg-white rounded-2xl border border-[#eae6f4] p-6">
            <h2 className="text-[15px] font-extrabold text-[#161326] mb-3 flex items-center gap-1.5">
              <Code2 className="w-4 h-4 text-[#6b21d6]" /> Skills & Expertise
            </h2>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((s) => (
                <span
                  key={s}
                  className="px-3 py-1 rounded-full bg-[#f3eeff] text-[#4c1d95] text-[12px] font-semibold"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Featured Projects Showcase */}
        <div className="bg-white rounded-2xl border border-[#eae6f4] p-6">
          <h2 className="text-[15px] font-extrabold text-[#161326] mb-4">Featured Projects</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {data.projects.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-xl bg-[#faf8ff] border border-[#eae6f4] hover:border-[#6b21d6] transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[14.5px] font-bold text-[#161326]">{p.title}</h3>
                    {p.link && (
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#6b21d6] hover:text-[#4c1d95]"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                  <p className="text-[11.5px] font-semibold text-[#6b21d6] mt-0.5">{p.stack}</p>
                  <p className="text-[12.5px] text-[#4b4760] mt-2 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Experience & Education */}
        <div className="grid sm:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-[#eae6f4] p-6">
            <h2 className="text-[15px] font-extrabold text-[#161326] mb-3 flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-[#6b21d6]" /> Experience
            </h2>
            <p className="text-[13.5px] font-semibold text-[#161326]">{data.experience}</p>
          </div>

          <div className="bg-white rounded-2xl border border-[#eae6f4] p-6">
            <h2 className="text-[15px] font-extrabold text-[#161326] mb-3 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#6b21d6]" /> Education
            </h2>
            <p className="text-[13.5px] font-semibold text-[#161326]">{data.education}</p>
          </div>
        </div>

        {/* Verified Footer */}
        <div className="text-center py-6 text-[12px] text-[#6e6b80]">
          Verified Public Profile on{' '}
          <Link href="/" className="font-bold text-[#6b21d6] hover:underline">
            Jobscrafter
          </Link>{' '}
          • Share URL: <code>/u/{data.username}</code>
        </div>
      </main>
    </div>
  );
}
