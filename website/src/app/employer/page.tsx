'use client';

import Link from 'next/link';
import { Users, ShieldCheck, TrendingUp, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Navbar } from '@/components/Navbar';

export default function EmployerHomePage() {
  return (
    <div className="min-h-screen bg-[#f5f3fb]">
      <Navbar portal="employer" />

      {/* 1. Employer Hero — Exact Diagonal Purple Swoosh + Bright Full-Bleed Photo */}
      <section className="relative overflow-hidden bg-[#3f1696]">
        {/* Right-side bright office recruiter photo */}
        <div className="hidden md:block absolute inset-y-0 right-0 w-[55%]">
          <img
            src="/images/hero_employer.jpg"
            alt="Employer Hiring Manager"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#4c1d95] via-[#4c1d95]/20 to-transparent" />
        </div>

        {/* Left diagonal purple gradient polygon */}
        <div
          className="hidden md:block absolute inset-y-0 left-0 w-[64%] bg-gradient-to-br from-[#34117e] via-[#4f1db8] to-[#7c3aed]"
          style={{ clipPath: 'polygon(0 0, 100% 0, 84% 100%, 0% 100%)' }}
        />

        {/* Soft lavender swoosh accent */}
        <div
          className="hidden md:block absolute inset-y-0 left-[50%] w-24 bg-[#a78bfa]/35"
          style={{ clipPath: 'polygon(65% 0, 100% 0, 35% 100%, 0 100%)' }}
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16">
          <div className="max-w-xl text-white">
            <h1 className="text-3xl sm:text-[42px] font-extrabold leading-[1.15] tracking-tight">
              Hire the <span className="text-[#facc15]">Right Talent</span>
              <br />
              Faster with Jobscrafter
            </h1>
            <p className="mt-3 text-white/90 text-[14px] sm:text-[15px] leading-relaxed max-w-md">
              Post jobs, reach thousands of verified candidates, and build your team with ease.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/employer/post-job"
                className="bg-white text-[#4c1d95] hover:bg-[#f3eeff] font-bold text-[13px] px-5 py-2.5 rounded-xl flex items-center gap-1.5 shadow transition"
              >
                Post a Job Now <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login?role=employer&mode=signup"
                className="border border-white/75 hover:bg-white/15 text-white font-semibold text-[13px] px-5 py-2.5 rounded-xl transition"
              >
                Create Employer Account
              </Link>
            </div>

            {/* Bottom Hero Stats Row matching Image #1 */}
            <div className="mt-8 grid grid-cols-3 gap-4 max-w-md pt-5 border-t border-white/20">
              {[
                { icon: Users, top: '10,000+', sub: 'Active Job Seekers' },
                { icon: ShieldCheck, top: 'Verified', sub: 'Candidates' },
                { icon: TrendingUp, top: 'Faster', sub: 'Hiring' },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.sub} className="flex items-center gap-2">
                    <Icon className="w-5 h-5 text-[#facc15] shrink-0" />
                    <div>
                      <p className="text-[13.5px] font-extrabold leading-tight">{s.top}</p>
                      <p className="text-[11px] text-white/80">{s.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Why Hire Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-11">
        <div className="grid md:grid-cols-3 gap-5">
          {[
            {
              title: 'Post Jobs in 2 Minutes',
              desc: 'Simple 3-step job posting wizard with instant reach to local verified candidates.',
            },
            {
              title: 'Smart Candidate Shortlisting',
              desc: 'Filter applicants, download ATS resumes, and shortlist the best talent in one click.',
            },
            {
              title: 'Affordable Hiring Plans',
              desc: 'Start hiring from ₹999/month with transparent pricing and priority support.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-[#eae6f4] p-5 space-y-2 shadow-xs"
            >
              <CheckCircle2 className="w-6 h-6 text-[#6b21d6]" />
              <h3 className="text-[14.5px] font-bold text-[#161326]">{item.title}</h3>
              <p className="text-[12.5px] text-[#6e6b80] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/employer/dashboard"
            className="bg-[#6b21d6] hover:bg-[#4c1d95] text-white font-semibold text-[13px] px-6 py-2.5 rounded-xl transition"
          >
            Open Employer Dashboard
          </Link>
          <Link
            href="/employer/pricing"
            className="border border-[#6b21d6] text-[#6b21d6] hover:bg-[#f3eeff] font-semibold text-[13px] px-6 py-2.5 rounded-xl transition"
          >
            View Hiring Plans
          </Link>
        </div>
      </section>
    </div>
  );
}
