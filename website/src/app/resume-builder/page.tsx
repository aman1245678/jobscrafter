'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Download,
  Plus,
  Trash2,
  Save,
  Sparkles,
  Globe,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { useStore } from '@/lib/store';
import { api, getToken } from '@/lib/api';

interface ExpEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  bullets: string;
}

interface EduEntry {
  id: string;
  degree: string;
  school: string;
  year: string;
  grade: string;
}

interface ProjectEntry {
  id: string;
  title: string;
  stack: string;
  link: string;
  desc: string;
}

type TemplateId = 'violet' | 'navy' | 'slate' | 'emerald';

const TEMPLATES: Array<{ id: TemplateId; name: string; primary: string; tint: string }> = [
  { id: 'violet', name: 'Modern Violet', primary: '#5b1bc4', tint: '#f3eeff' },
  { id: 'navy', name: 'Corporate Navy', primary: '#1e3a8a', tint: '#eff6ff' },
  { id: 'slate', name: 'Minimal Slate', primary: '#0f172a', tint: '#f1f5f9' },
  { id: 'emerald', name: 'Emerald Creative', primary: '#047857', tint: '#ecfdf5' },
];

export default function ResumeBuilderPage() {
  const { profile, updateProfile } = useStore();
  const [template, setTemplate] = useState<TemplateId>('violet');
  const [activeTab, setActiveTab] = useState<'basics' | 'experience' | 'education' | 'projects' | 'skills'>('basics');

  const [name, setName] = useState(profile.name);
  const [headline, setHeadline] = useState('Full-Stack Developer & Operations Specialist');
  const [phone, setPhone] = useState(profile.phone);
  const [email, setEmail] = useState(profile.email);
  const [location, setLocation] = useState(profile.location);
  const [linkedin, setLinkedin] = useState('linkedin.com/in/deepak-yadav');
  const [github, setGithub] = useState('github.com/deepak-yadav');
  const [summary, setSummary] = useState(
    'Results-driven professional with proven experience building scalable apps, managing customer operations, and delivering high-impact projects on time.',
  );

  const [experiences, setExperiences] = useState<ExpEntry[]>([
    {
      id: 'e1',
      role: 'Retail Sales & Operations Associate',
      company: 'Reliance Retail, Patna',
      period: 'Jan 2025 – Present',
      bullets:
        'Consistently exceeded monthly sales targets by 22%.\nManaged daily billing, inventory tracking, and 50+ customer inquiries.\nTrained 4 new team members on CRM and POS tools.',
    },
  ]);

  const [educations, setEducations] = useState<EduEntry[]>([
    {
      id: 'ed1',
      degree: 'Bachelor of Commerce (B.Com)',
      school: 'Patna University, Bihar',
      year: '2021 – 2024',
      grade: '76% First Division',
    },
  ]);

  const [projects, setProjects] = useState<ProjectEntry[]>([
    {
      id: 'p1',
      title: 'Store Inventory & Billing Tracker',
      stack: 'Excel, SQL, React',
      link: 'jobscrafter.in/u/deepak-yadav',
      desc: 'Built an automated daily stock tracker that reduced inventory mismatch by 35%.',
    },
  ]);

  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState<string[]>([
    ...profile.skills,
    'Team Leadership',
    'CRM & Billing',
  ]);
  const [languages, setLanguages] = useState('Hindi (Native), English (Professional)');
  const [savedNotice, setSavedNotice] = useState('');

  const tpl = TEMPLATES.find((t) => t.id === template) || TEMPLATES[0];

  const addSkill = () => {
    const v = skillInput.trim();
    if (!v || skills.includes(v)) return;
    setSkills((s) => [...s, v]);
    setSkillInput('');
  };

  const handleSave = async () => {
    const resumePayload = {
      template,
      name,
      headline,
      phone,
      email,
      location,
      linkedin,
      github,
      summary,
      experiences,
      educations,
      projects,
      skills,
      languages,
    };
    await updateProfile({
      name,
      role: headline,
      phone,
      location,
      summary,
      education: educations[0] ? `${educations[0].degree} — ${educations[0].school}` : '',
      experience: experiences[0] ? `${experiences[0].role} at ${experiences[0].company}` : '',
      skills,
    });
    if (getToken()) {
      api
        .updateProfile({
          headline,
          linkedinUrl: linkedin,
          githubUrl: github,
          resumeJson: resumePayload,
        })
        .catch(() => {});
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem('jobscrafter_resume_studio', JSON.stringify(resumePayload));
    }
    setSavedNotice('Resume saved & synced to your Portfolio ✓');
    setTimeout(() => setSavedNotice(''), 3000);
  };

  return (
    <div className="min-h-screen bg-[#f5f3fb]">
      <div className="no-print">
        <Navbar portal="candidate" />
      </div>

      {/* Top Studio Toolbar */}
      <div className="no-print bg-white border-b border-[#eae6f4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[17px] font-extrabold text-[#161326] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#6b21d6]" /> Pro Resume Studio
            </h1>
            <p className="text-[11.5px] text-[#6e6b80]">
              ATS-friendly A4 templates • Real-time preview • 1-Click PDF Export
            </p>
          </div>

          {/* Template Picker */}
          <div className="flex flex-wrap items-center gap-1.5">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTemplate(t.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold border flex items-center gap-1.5 cursor-pointer transition ${
                  template === t.id
                    ? 'border-[#6b21d6] bg-[#f3eeff] text-[#4c1d95]'
                    : 'border-[#eae6f4] bg-white text-[#4b4760]'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: t.primary }}
                />
                {t.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/candidate/portfolio"
              className="px-3 py-2 rounded-xl border border-[#eae6f4] hover:border-[#6b21d6] text-[12px] font-semibold text-[#161326] flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-[#6b21d6]" /> Public Portfolio
            </Link>
            <button
              type="button"
              onClick={handleSave}
              className="px-3.5 py-2 rounded-xl border border-[#6b21d6] text-[#6b21d6] hover:bg-[#f3eeff] text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Save
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-[#6b21d6] hover:bg-[#4c1d95] text-white text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Download PDF
            </button>
          </div>
        </div>
      </div>

      {savedNotice && (
        <div className="no-print max-w-7xl mx-auto px-4 sm:px-6 pt-3">
          <div className="px-4 py-2 rounded-xl bg-[#dcfce7] text-[#16a34a] text-[12.5px] font-bold">
            {savedNotice}
          </div>
        </div>
      )}

      {/* Main Split Studio: Left Editor | Right Live A4 Sheet */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid lg:grid-cols-12 gap-6 items-start">
        {/* LEFT EDITOR PANEL */}
        <div className="no-print lg:col-span-5 bg-white rounded-2xl border border-[#eae6f4] overflow-hidden">
          <div className="flex overflow-x-auto border-b border-[#eae6f4] bg-[#faf8ff] text-[12px] font-semibold">
            {(
              [
                ['basics', 'Basics'],
                ['experience', 'Experience'],
                ['education', 'Education'],
                ['projects', 'Projects'],
                ['skills', 'Skills'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setActiveTab(k)}
                className={`px-3.5 py-2.5 border-b-2 shrink-0 cursor-pointer transition ${
                  activeTab === k
                    ? 'border-[#6b21d6] text-[#6b21d6] bg-white'
                    : 'border-transparent text-[#6e6b80]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-4 space-y-3 max-h-[75vh] overflow-y-auto text-[12.5px]">
            {activeTab === 'basics' && (
              <>
                {[
                  ['Full Name', name, setName],
                  ['Professional Headline', headline, setHeadline],
                  ['Email', email, setEmail],
                  ['Phone', phone, setPhone],
                  ['Location', location, setLocation],
                  ['LinkedIn', linkedin, setLinkedin],
                  ['GitHub / Portfolio', github, setGithub],
                ].map(([label, val, setter]) => (
                  <div key={String(label)}>
                    <label className="block text-[11px] font-bold text-[#6e6b80] mb-1">
                      {String(label)}
                    </label>
                    <input
                      value={String(val)}
                      onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#eae6f4] outline-none focus:border-[#6b21d6]"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-[11px] font-bold text-[#6e6b80] mb-1">
                    Professional Summary
                  </label>
                  <textarea
                    rows={3}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#eae6f4] outline-none focus:border-[#6b21d6]"
                  />
                </div>
              </>
            )}

            {activeTab === 'experience' && (
              <div className="space-y-3">
                {experiences.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="p-3 rounded-xl bg-[#faf8ff] border border-[#eae6f4] space-y-2"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold text-[#6b21d6]">
                        Experience #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExperiences((list) => list.filter((x) => x.id !== exp.id))
                        }
                        className="text-[#dc2626] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      value={exp.role}
                      onChange={(e) =>
                        setExperiences((l) =>
                          l.map((x) => (x.id === exp.id ? { ...x, role: e.target.value } : x)),
                        )
                      }
                      placeholder="Job Role"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={exp.company}
                        onChange={(e) =>
                          setExperiences((l) =>
                            l.map((x) =>
                              x.id === exp.id ? { ...x, company: e.target.value } : x,
                            ),
                          )
                        }
                        placeholder="Company"
                        className="px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white"
                      />
                      <input
                        value={exp.period}
                        onChange={(e) =>
                          setExperiences((l) =>
                            l.map((x) =>
                              x.id === exp.id ? { ...x, period: e.target.value } : x,
                            ),
                          )
                        }
                        placeholder="Duration"
                        className="px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white"
                      />
                    </div>
                    <textarea
                      rows={3}
                      value={exp.bullets}
                      onChange={(e) =>
                        setExperiences((l) =>
                          l.map((x) => (x.id === exp.id ? { ...x, bullets: e.target.value } : x)),
                        )
                      }
                      placeholder="One achievement per line..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setExperiences((l) => [
                      ...l,
                      {
                        id: `e-${Date.now()}`,
                        role: 'New Role',
                        company: 'Company Name',
                        period: '2024 – 2025',
                        bullets: 'Key achievement or responsibility.',
                      },
                    ])
                  }
                  className="w-full py-2 rounded-xl border border-dashed border-[#6b21d6] text-[#6b21d6] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Experience
                </button>
              </div>
            )}

            {activeTab === 'education' && (
              <div className="space-y-3">
                {educations.map((ed, idx) => (
                  <div
                    key={ed.id}
                    className="p-3 rounded-xl bg-[#faf8ff] border border-[#eae6f4] space-y-2"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold text-[#6b21d6]">
                        Education #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEducations((list) => list.filter((x) => x.id !== ed.id))
                        }
                        className="text-[#dc2626] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      value={ed.degree}
                      onChange={(e) =>
                        setEducations((l) =>
                          l.map((x) => (x.id === ed.id ? { ...x, degree: e.target.value } : x)),
                        )
                      }
                      placeholder="Degree"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white"
                    />
                    <input
                      value={ed.school}
                      onChange={(e) =>
                        setEducations((l) =>
                          l.map((x) => (x.id === ed.id ? { ...x, school: e.target.value } : x)),
                        )
                      }
                      placeholder="University / College"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={ed.year}
                        onChange={(e) =>
                          setEducations((l) =>
                            l.map((x) => (x.id === ed.id ? { ...x, year: e.target.value } : x)),
                          )
                        }
                        placeholder="Year"
                        className="px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white"
                      />
                      <input
                        value={ed.grade}
                        onChange={(e) =>
                          setEducations((l) =>
                            l.map((x) => (x.id === ed.id ? { ...x, grade: e.target.value } : x)),
                          )
                        }
                        placeholder="Grade / %"
                        className="px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white"
                      />
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setEducations((l) => [
                      ...l,
                      {
                        id: `ed-${Date.now()}`,
                        degree: '12th Intermediate',
                        school: 'BSEB Patna',
                        year: '2021',
                        grade: '78%',
                      },
                    ])
                  }
                  className="w-full py-2 rounded-xl border border-dashed border-[#6b21d6] text-[#6b21d6] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Education
                </button>
              </div>
            )}

            {activeTab === 'projects' && (
              <div className="space-y-3">
                {projects.map((p, idx) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl bg-[#faf8ff] border border-[#eae6f4] space-y-2"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold text-[#6b21d6]">
                        Project #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => setProjects((list) => list.filter((x) => x.id !== p.id))}
                        className="text-[#dc2626] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      value={p.title}
                      onChange={(e) =>
                        setProjects((l) =>
                          l.map((x) => (x.id === p.id ? { ...x, title: e.target.value } : x)),
                        )
                      }
                      placeholder="Project Title"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white"
                    />
                    <input
                      value={p.stack}
                      onChange={(e) =>
                        setProjects((l) =>
                          l.map((x) => (x.id === p.id ? { ...x, stack: e.target.value } : x)),
                        )
                      }
                      placeholder="Tech / Tools used"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white"
                    />
                    <textarea
                      rows={2}
                      value={p.desc}
                      onChange={(e) =>
                        setProjects((l) =>
                          l.map((x) => (x.id === p.id ? { ...x, desc: e.target.value } : x)),
                        )
                      }
                      placeholder="Short impact description..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#eae6f4] bg-white"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setProjects((l) => [
                      ...l,
                      {
                        id: `p-${Date.now()}`,
                        title: 'New Project',
                        stack: 'Tools / Skills',
                        link: '',
                        desc: 'Describe what you built and the result.',
                      },
                    ])
                  }
                  className="w-full py-2 rounded-xl border border-dashed border-[#6b21d6] text-[#6b21d6] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Project
                </button>
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="Add a skill (e.g. Tally, React)..."
                    className="flex-1 px-3 py-2 rounded-lg border border-[#eae6f4] outline-none focus:border-[#6b21d6]"
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="px-3.5 py-2 rounded-lg bg-[#6b21d6] text-white font-semibold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded-full bg-[#f3eeff] text-[#4c1d95] font-semibold text-[11.5px] flex items-center gap-1.5"
                    >
                      {s}
                      <button
                        type="button"
                        onClick={() => setSkills((list) => list.filter((x) => x !== s))}
                        className="text-[#6b21d6] hover:text-[#dc2626] cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#6e6b80] mb-1">
                    Languages
                  </label>
                  <input
                    value={languages}
                    onChange={(e) => setLanguages(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT LIVE A4 RESUME SHEET */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="resume-a4-sheet w-full max-w-[740px] bg-white rounded-2xl border border-[#eae6f4] shadow-xl overflow-hidden">
            {/* Top Band for Navy / Slate */}
            {(template === 'navy' || template === 'slate') && (
              <div
                className="px-8 py-6 text-white flex items-center justify-between gap-4"
                style={{ backgroundColor: tpl.primary }}
              >
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight">{name}</h2>
                  <p className="text-[13px] text-white/85 mt-0.5 font-medium">{headline}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2.5 text-[11px] text-white/80">
                    <span>{phone}</span>
                    <span>• {email}</span>
                    <span>• {location}</span>
                  </div>
                </div>
                <img
                  src="/images/avatar_deepak.jpg"
                  alt={name}
                  className="w-16 h-16 rounded-xl object-cover border-2 border-white/40 shrink-0"
                />
              </div>
            )}

            <div className="grid sm:grid-cols-12 min-h-[780px]">
              {/* Left Sidebar for Violet / Emerald */}
              {(template === 'violet' || template === 'emerald') && (
                <div
                  className="sm:col-span-4 p-6 space-y-5"
                  style={{ backgroundColor: tpl.tint }}
                >
                  <div className="text-center">
                    <img
                      src="/images/avatar_deepak.jpg"
                      alt={name}
                      className="w-22 h-22 mx-auto rounded-2xl object-cover border-3 border-white shadow-md"
                    />
                  </div>
                  <div className="space-y-1.5 text-[11.5px] text-[#161326]">
                    <h3
                      className="text-[10.5px] font-extrabold uppercase tracking-wider mb-1.5"
                      style={{ color: tpl.primary }}
                    >
                      Contact
                    </h3>
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3 h-3 shrink-0" /> {phone}
                    </p>
                    <p className="flex items-center gap-1.5 break-all">
                      <Mail className="w-3 h-3 shrink-0" /> {email}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 shrink-0" /> {location}
                    </p>
                    {linkedin && (
                      <p className="flex items-center gap-1.5 break-all">
                        <Linkedin className="w-3 h-3 shrink-0" /> {linkedin}
                      </p>
                    )}
                    {github && (
                      <p className="flex items-center gap-1.5 break-all">
                        <Github className="w-3 h-3 shrink-0" /> {github}
                      </p>
                    )}
                  </div>

                  <div>
                    <h3
                      className="text-[10.5px] font-extrabold uppercase tracking-wider mb-2"
                      style={{ color: tpl.primary }}
                    >
                      Core Skills
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {skills.map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 bg-white rounded-md text-[10.5px] font-semibold border border-black/5"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3
                      className="text-[10.5px] font-extrabold uppercase tracking-wider mb-1"
                      style={{ color: tpl.primary }}
                    >
                      Languages
                    </h3>
                    <p className="text-[11.5px] text-[#4b4760]">{languages}</p>
                  </div>
                </div>
              )}

              {/* Main Content Column */}
              <div
                className={
                  template === 'violet' || template === 'emerald'
                    ? 'sm:col-span-8 p-7 space-y-5'
                    : 'sm:col-span-12 p-8 space-y-5'
                }
              >
                {(template === 'violet' || template === 'emerald') && (
                  <div className="border-b border-[#eae6f4] pb-3.5">
                    <h2 className="text-2xl font-extrabold text-[#161326] tracking-tight">
                      {name}
                    </h2>
                    <p className="text-[13px] font-bold mt-0.5" style={{ color: tpl.primary }}>
                      {headline}
                    </p>
                  </div>
                )}

                {/* Summary */}
                <section>
                  <h3
                    className="text-[11px] font-extrabold uppercase tracking-wider mb-1.5"
                    style={{ color: tpl.primary }}
                  >
                    Professional Summary
                  </h3>
                  <p className="text-[12px] text-[#3f3c52] leading-relaxed">{summary}</p>
                </section>

                {/* Experience */}
                <section>
                  <h3
                    className="text-[11px] font-extrabold uppercase tracking-wider mb-2"
                    style={{ color: tpl.primary }}
                  >
                    Work Experience
                  </h3>
                  <div className="space-y-3">
                    {experiences.map((exp) => (
                      <div key={exp.id}>
                        <div className="flex justify-between items-baseline gap-2">
                          <p className="text-[13px] font-bold text-[#161326]">{exp.role}</p>
                          <span className="text-[11px] font-semibold text-[#6e6b80] shrink-0">
                            {exp.period}
                          </span>
                        </div>
                        <p className="text-[11.5px] font-semibold text-[#6e6b80]">{exp.company}</p>
                        <ul className="mt-1 list-disc pl-4 space-y-0.5 text-[11.5px] text-[#3f3c52]">
                          {exp.bullets
                            .split('\n')
                            .map((b) => b.trim())
                            .filter(Boolean)
                            .map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Projects */}
                <section>
                  <h3
                    className="text-[11px] font-extrabold uppercase tracking-wider mb-2"
                    style={{ color: tpl.primary }}
                  >
                    Key Projects
                  </h3>
                  <div className="space-y-2.5">
                    {projects.map((p) => (
                      <div key={p.id}>
                        <div className="flex justify-between items-baseline gap-2">
                          <p className="text-[12.5px] font-bold text-[#161326]">{p.title}</p>
                          <span className="text-[10.5px] font-semibold text-[#6e6b80]">
                            {p.stack}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[#3f3c52] mt-0.5">{p.desc}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Education */}
                <section>
                  <h3
                    className="text-[11px] font-extrabold uppercase tracking-wider mb-2"
                    style={{ color: tpl.primary }}
                  >
                    Education
                  </h3>
                  <div className="space-y-2">
                    {educations.map((ed) => (
                      <div key={ed.id} className="flex justify-between items-baseline gap-2">
                        <div>
                          <p className="text-[12.5px] font-bold text-[#161326]">{ed.degree}</p>
                          <p className="text-[11.5px] text-[#6e6b80]">
                            {ed.school} • {ed.grade}
                          </p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#6e6b80] shrink-0">
                          {ed.year}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Skills row for top-header templates */}
                {(template === 'navy' || template === 'slate') && (
                  <section>
                    <h3
                      className="text-[11px] font-extrabold uppercase tracking-wider mb-1.5"
                      style={{ color: tpl.primary }}
                    >
                      Skills & Languages
                    </h3>
                    <p className="text-[11.5px] text-[#3f3c52]">
                      <strong>Skills:</strong> {skills.join(' • ')}
                    </p>
                    <p className="text-[11.5px] text-[#3f3c52] mt-1">
                      <strong>Languages:</strong> {languages}
                    </p>
                  </section>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
