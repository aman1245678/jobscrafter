'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Globe,
  Copy,
  ExternalLink,
  Check,
  Plus,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';
import { api, getToken } from '@/lib/api';

interface PortfolioProject {
  id: string;
  title: string;
  stack: string;
  link: string;
  desc: string;
}

export default function CandidatePortfolioBuilderPage() {
  const { profile, updateProfile } = useStore();
  const defaultSlug = profile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const [username, setUsername] = useState(defaultSlug || 'deepak-yadav');
  const [isPublic, setIsPublic] = useState(true);
  const [theme, setTheme] = useState<'royal' | 'midnight' | 'emerald'>('royal');
  const [headline, setHeadline] = useState('Full-Stack Developer & Operations Specialist');
  const [bio, setBio] = useState(profile.summary);
  const [linkedin, setLinkedin] = useState('https://linkedin.com/in/deepak-yadav');
  const [github, setGithub] = useState('https://github.com/deepak-yadav');
  const [website, setWebsite] = useState('https://jobscrafter.in');
  const [projects, setProjects] = useState<PortfolioProject[]>([
    {
      id: 'pp1',
      title: 'Store Inventory & Billing Tracker',
      stack: 'React, SQL, Excel',
      link: 'https://jobscrafter.in',
      desc: 'Automated daily inventory & POS billing tracker that reduced stock mismatch by 35%.',
    },
    {
      id: 'pp2',
      title: 'Local Delivery Route Optimizer',
      stack: 'Flutter, Maps, Node.js',
      link: 'https://jobscrafter.in',
      desc: 'Smart multi-stop delivery planner built for Patna hyperlocal delivery partners.',
    },
  ]);

  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const cleanSlug = username
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/^-+|-+$/g, '') || 'deepak-yadav';

  const publicPath = `/u/${cleanSlug}`;

  const handleCopy = () => {
    const fullUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${publicPath}`
        : `https://jobscrafter.in${publicPath}`;
    navigator.clipboard?.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleSave = async () => {
    const payload = {
      name: profile.name,
      username: cleanSlug,
      isPublicPortfolio: isPublic,
      portfolioTheme: theme,
      headline,
      summary: bio,
      location: profile.location,
      email: profile.email,
      skills: profile.skills,
      education: profile.education,
      experience: profile.experience,
      linkedinUrl: linkedin,
      githubUrl: github,
      websiteUrl: website,
      projects,
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(`jobscrafter_portfolio_${cleanSlug}`, JSON.stringify(payload));
    }

    await updateProfile({ role: headline, summary: bio });
    if (getToken()) {
      api
        .updateProfile({
          username: cleanSlug,
          isPublicPortfolio: isPublic,
          portfolioTheme: theme,
          headline,
          summary: bio,
          linkedinUrl: linkedin,
          githubUrl: github,
          websiteUrl: website,
          resumeJson: { portfolioProjects: projects },
        })
        .catch(() => {});
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <DashboardShell portal="candidate">
      <div className="space-y-5">
        {/* Shareable Public Link Hero Card */}
        <div className="bg-gradient-to-r from-[#4c1d95] to-[#6b21d6] rounded-2xl p-5 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-[#facc15] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Public Shareable Portfolio
            </p>
            <h1 className="text-xl font-extrabold mt-0.5">Your Personal Portfolio Website</h1>
            <p className="text-[12.5px] text-white/85 mt-0.5">
              Share your live link on WhatsApp, LinkedIn, or resumes — anyone can view it publicly!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Link Copied!' : 'Copy Public Link'}
            </button>
            <Link
              href={publicPath}
              target="_blank"
              className="px-4 py-2 rounded-xl bg-white text-[#4c1d95] hover:bg-[#f3eeff] text-[12px] font-bold flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5" /> Open Live Page <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Portfolio Editor Card */}
        <div className="bg-white rounded-2xl border border-[#eae6f4] p-6 space-y-5 text-[13px]">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11.5px] font-bold text-[#6e6b80] mb-1">
                Custom Public Username URL
              </label>
              <div className="flex items-center rounded-lg border border-[#eae6f4] overflow-hidden focus-within:border-[#6b21d6]">
                <span className="px-3 py-2 bg-[#f7f5fc] text-[#6e6b80] text-[12px] font-semibold border-r border-[#eae6f4]">
                  jobscrafter.in/u/
                </span>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="flex-1 px-3 py-2 outline-none font-semibold text-[#161326]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-[#6e6b80] mb-1">
                Portfolio Theme
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['royal', 'Royal Purple', '#6b21d6'],
                    ['midnight', 'Midnight Dark', '#0f172a'],
                    ['emerald', 'Emerald Fresh', '#047857'],
                  ] as const
                ).map(([id, label, color]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTheme(id)}
                    className={`py-2 px-2 rounded-lg border text-[11.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                      theme === id
                        ? 'border-[#6b21d6] bg-[#f3eeff] text-[#4c1d95]'
                        : 'border-[#eae6f4] text-[#4b4760]'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                    {label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#f7f5fc] border border-[#eae6f4] cursor-pointer">
            <div>
              <p className="font-bold text-[#161326]">Public Portfolio Visibility</p>
              <p className="text-[11.5px] text-[#6e6b80]">
                Allow recruiters and anyone with your link to view your portfolio without logging in
              </p>
            </div>
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="w-4 h-4 accent-[#6b21d6]"
            />
          </label>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-[11.5px] font-bold text-[#6e6b80] mb-1">
                Portfolio Headline
              </label>
              <input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11.5px] font-bold text-[#6e6b80] mb-1">
                About Me / Bio
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-bold text-[#6e6b80] mb-1">LinkedIn</label>
              <input
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-bold text-[#6e6b80] mb-1">GitHub</label>
              <input
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11.5px] font-bold text-[#6e6b80] mb-1">
                Personal Website / Link
              </label>
              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
              />
            </div>
          </div>

          {/* Featured Projects */}
          <div className="space-y-3 pt-2 border-t border-[#eae6f4]">
            <div className="flex items-center justify-between">
              <h2 className="text-[14.5px] font-extrabold text-[#161326]">Featured Projects</h2>
              <button
                type="button"
                onClick={() =>
                  setProjects((p) => [
                    ...p,
                    {
                      id: `pp-${Date.now()}`,
                      title: 'New Project',
                      stack: 'Skills / Tech',
                      link: 'https://jobscrafter.in',
                      desc: 'Describe your project and achievements.',
                    },
                  ])
                }
                className="text-[12px] font-semibold text-[#6b21d6] flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Project
              </button>
            </div>

            {projects.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-xl bg-[#faf8ff] border border-[#eae6f4] space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    value={p.title}
                    onChange={(e) =>
                      setProjects((l) =>
                        l.map((x) => (x.id === p.id ? { ...x, title: e.target.value } : x)),
                      )
                    }
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white font-semibold"
                    placeholder="Project Title"
                  />
                  <input
                    value={p.stack}
                    onChange={(e) =>
                      setProjects((l) =>
                        l.map((x) => (x.id === p.id ? { ...x, stack: e.target.value } : x)),
                      )
                    }
                    className="w-44 px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white"
                    placeholder="Tech Stack"
                  />
                  <button
                    type="button"
                    onClick={() => setProjects((l) => l.filter((x) => x.id !== p.id))}
                    className="p-1.5 text-[#dc2626] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={p.desc}
                  onChange={(e) =>
                    setProjects((l) =>
                      l.map((x) => (x.id === p.id ? { ...x, desc: e.target.value } : x)),
                    )
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-2.5 rounded-xl bg-[#6b21d6] hover:bg-[#4c1d95] text-white font-semibold cursor-pointer"
          >
            {saved ? 'Portfolio Published & Saved ✓' : 'Publish & Save Portfolio'}
          </button>
        </div>
      </div>
    </DashboardShell>
  );
}
