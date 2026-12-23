'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  ShieldCheck,
  Zap,
  Bell,
  FileText,
  Briefcase,
  ArrowRight,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { useStore } from '@/lib/store';

export default function HomePage() {
  const router = useRouter();
  const { jobs } = useStore();
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/jobs?q=${encodeURIComponent(query)}&city=${encodeURIComponent(city)}`);
  };

  const popular = ['Delivery', 'Sales', 'Telecaller', 'Accountant'];

  return (
    <div className="min-h-screen bg-[#f5f3fb]">
      <Navbar portal="candidate" />

      {/* 1. Candidate Hero — Exact Diagonal Purple Swoosh + Bright Full-Bleed Photo */}
      <section className="relative overflow-hidden bg-[#4b1fa8]">
        {/* Right-side bright full-bleed photo */}
        <div className="hidden md:block absolute inset-y-0 right-0 w-[56%]">
          <img
            src="/images/hero_candidate.jpg"
            alt="Smiling Indian Job Seeker"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#5822c9] via-[#5822c9]/20 to-transparent" />
        </div>

        {/* Left diagonal purple gradient polygon */}
        <div
          className="hidden md:block absolute inset-y-0 left-0 w-[64%] bg-gradient-to-br from-[#3f1696] via-[#5c23cf] to-[#7c3aed]"
          style={{ clipPath: 'polygon(0 0, 100% 0, 84% 100%, 0% 100%)' }}
        />

        {/* Soft lavender swoosh ribbon */}
        <div
          className="hidden md:block absolute inset-y-0 left-[50%] w-24 bg-[#a78bfa]/35 blur-[1px]"
          style={{ clipPath: 'polygon(65% 0, 100% 0, 35% 100%, 0 100%)' }}
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16">
          <div className="max-w-xl text-white">
            <h1 className="text-3xl sm:text-[42px] font-extrabold leading-[1.15] tracking-tight">
              Find the <span className="text-[#facc15]">Right Job</span>
              <br />
              Near You
            </h1>
            <p className="mt-3 text-white/90 text-[14px] sm:text-[15px] leading-relaxed max-w-md">
              Thousands of verified job opportunities from trusted companies.
            </p>

            {/* Compact White Pill Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mt-6 bg-white p-1.5 rounded-xl shadow-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 max-w-lg"
            >
              <div className="flex items-center gap-2 flex-1 px-2.5">
                <Search className="w-4 h-4 text-[#6e6b80] shrink-0" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Job title, keywords..."
                  className="w-full py-2 text-[13px] text-[#161326] outline-none"
                />
              </div>
              <div className="hidden sm:block h-6 w-px bg-[#e6e1f2]" />
              <div className="flex items-center gap-1.5 sm:w-36 px-2.5">
                <MapPin className="w-4 h-4 text-[#6b21d6] shrink-0" />
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Your City"
                  className="w-full py-2 text-[13px] text-[#161326] outline-none"
                />
              </div>
              <button
                type="submit"
                className="bg-[#6b21d6] hover:bg-[#4c1d95] text-white text-[12.5px] font-semibold px-4 py-2.5 rounded-lg transition cursor-pointer shrink-0"
              >
                Search Jobs
              </button>
            </form>

            {/* Popular Tags */}
            <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px]">
              <span className="text-white/90 font-semibold">Popular:</span>
              {popular.map((tag) => (
                <Link
                  key={tag}
                  href={`/jobs?q=${encodeURIComponent(tag)}`}
                  className="px-3 py-1 rounded-full bg-white/18 hover:bg-white/28 text-white font-medium backdrop-blur-sm transition"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4-Feature Strip directly matching Image #1 */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        <div className="bg-white rounded-2xl border border-[#eae6f4] shadow-md py-4 px-3 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#f1edf9]">
          {[
            { icon: ShieldCheck, title: 'Verified Jobs', href: '/jobs' },
            { icon: Zap, title: 'Quick Apply', href: '/jobs' },
            { icon: Bell, title: 'Job Alerts', href: '/candidate/dashboard' },
            { icon: FileText, title: 'Build Resume', href: '/resume-builder' },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <Link
                key={f.title}
                href={f.href}
                className="flex flex-col items-center justify-center gap-1.5 py-2 px-3 hover:bg-[#faf8ff] rounded-xl transition"
              >
                <Icon className="w-6 h-6 text-[#6b21d6]" strokeWidth={1.9} />
                <span className="text-[13px] font-bold text-[#161326]">{f.title}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recommended Jobs */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#161326]">Recommended Jobs</h2>
            <p className="text-[12.5px] text-[#6e6b80]">
              Fresh verified opportunities hiring right now in Patna & nearby cities
            </p>
          </div>
          <Link
            href="/jobs"
            className="text-[12.5px] font-semibold text-[#6b21d6] hover:underline flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs
            .filter((j) => j.status === 'Active')
            .slice(0, 6)
            .map((job) => (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="bg-white rounded-xl border border-[#eae6f4] p-4 hover:border-[#6b21d6] hover:shadow-md transition flex flex-col justify-between"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-extrabold text-xs shrink-0"
                    style={{ backgroundColor: job.logoBg }}
                  >
                    {job.logoText}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[14px] font-bold text-[#161326] truncate">{job.title}</h3>
                    <p className="text-[12px] text-[#6e6b80]">{job.company}</p>
                  </div>
                </div>

                <div className="mt-3.5 pt-3 border-t border-[#f3eeff] space-y-2">
                  <p className="text-[13px] font-bold text-[#4c1d95]">{job.salary}</p>
                  <div className="flex items-center justify-between text-[11.5px] text-[#6e6b80]">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {job.city}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5" /> {job.jobType}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#dcfce7] text-[#16a34a] font-semibold text-[10.5px]">
                      Hiring Now
                    </span>
                  </div>
                </div>
              </Link>
            ))}
        </div>
      </section>

      {/* Employer CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
        <div className="rounded-2xl bg-gradient-to-r from-[#43188a] to-[#6b21d6] p-6 sm:p-7 text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-md">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold">Looking to Hire Top Talent?</h3>
            <p className="text-white/85 text-[13px] mt-1">
              Switch to the Employer Portal to post jobs, browse candidates, and hire faster.
            </p>
          </div>
          <Link
            href="/employer"
            className="bg-white text-[#4c1d95] hover:bg-[#f3eeff] font-bold text-[13px] px-5 py-2.5 rounded-xl transition shrink-0"
          >
            For Employers →
          </Link>
        </div>
      </section>
    </div>
  );
}
