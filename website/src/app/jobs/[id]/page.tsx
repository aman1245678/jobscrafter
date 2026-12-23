'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { MapPin, Briefcase, Wallet, Bookmark, CheckCircle2, ChevronRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { useStore } from '@/lib/store';

export default function JobDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { jobs, applications, savedJobIds, applyToJob, toggleSaveJob } = useStore();
  const [showSuccess, setShowSuccess] = useState(false);

  const job = jobs.find((j) => j.id === id) || jobs[0];
  const applied = applications.some((a) => a.job.id === job.id);
  const saved = savedJobIds.includes(job.id);

  const handleApply = () => {
    applyToJob(job);
    setShowSuccess(true);
  };

  return (
    <div className="min-h-screen bg-[#f7f5fc]">
      <Navbar portal="candidate" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-7">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-[12px] text-[#6e6b80] mb-4">
          <Link href="/" className="hover:text-[#6b21d6]">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/jobs" className="hover:text-[#6b21d6]">
            Find Jobs
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#161326] font-medium">{job.title}</span>
        </div>

        {/* Top Header Card */}
        <div className="bg-white rounded-2xl border border-[#eae6f4] p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-extrabold text-sm shrink-0"
              style={{ backgroundColor: job.logoBg }}
            >
              {job.logoText}
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#161326]">{job.title}</h1>
              <p className="text-[13.5px] text-[#6e6b80]">{job.company}</p>
              <div className="flex flex-wrap items-center gap-4 mt-2.5 text-[12.5px] text-[#4b4760]">
                <span className="flex items-center gap-1.5 font-semibold text-[#161326]">
                  <Wallet className="w-4 h-4 text-[#6b21d6]" /> {job.salary}
                </span>
                <span className="flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-[#6e6b80]" /> {job.jobType}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#6e6b80]" /> {job.location}
                </span>
              </div>
            </div>
          </div>

          <div className="flex sm:flex-row flex-col gap-2.5 shrink-0">
            <button
              type="button"
              disabled={applied}
              onClick={handleApply}
              className={`px-6 py-2.5 rounded-xl text-[13px] font-semibold transition cursor-pointer ${
                applied
                  ? 'bg-[#16a34a] text-white cursor-default'
                  : 'bg-[#6b21d6] hover:bg-[#4c1d95] text-white'
              }`}
            >
              {applied ? 'Applied ✓' : 'Apply Now'}
            </button>
            <button
              type="button"
              onClick={() => toggleSaveJob(job.id)}
              className="px-4 py-2.5 rounded-xl border border-[#6b21d6] text-[#6b21d6] hover:bg-[#f3eeff] text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
              {saved ? 'Saved' : 'Save Job'}
            </button>
          </div>
        </div>

        {/* Description + Overview Grid */}
        <div className="mt-5 grid md:grid-cols-12 gap-5">
          <div className="md:col-span-8 space-y-4">
            <div className="bg-white rounded-2xl border border-[#eae6f4] p-5">
              <h2 className="text-[15px] font-extrabold text-[#161326] mb-3">
                Job Description
              </h2>
              <ul className="space-y-2 text-[13px] text-[#4b4760] list-disc pl-5">
                {job.description.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-[#eae6f4] p-5">
              <h2 className="text-[15px] font-extrabold text-[#161326] mb-3">Requirements</h2>
              <ul className="space-y-2 text-[13px] text-[#4b4760] list-disc pl-5">
                {job.requirements.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="md:col-span-4 bg-white rounded-2xl border border-[#eae6f4] p-5 self-start">
            <h2 className="text-[15px] font-extrabold text-[#161326] mb-3">Job Overview</h2>
            <dl className="divide-y divide-[#f3eeff] text-[12.5px]">
              {[
                ['Posted', job.posted],
                ['Vacancies', String(job.vacancies)],
                ['Experience', job.experience],
                ['Job Type', job.jobType],
                ['Category', job.category],
              ].map(([k, v]) => (
                <div key={k} className="py-2.5 flex justify-between">
                  <dt className="text-[#6e6b80]">{k}</dt>
                  <dd className="font-semibold text-[#161326]">{v}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </div>

      {/* Application Submitted Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center shadow-2xl">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#dcfce7] text-[#16a34a] flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-[#161326]">
              Application Submitted!
            </h3>
            <p className="mt-1.5 text-[13px] text-[#6e6b80]">
              You have successfully applied for{' '}
              <strong className="text-[#161326]">{job.title}</strong> at{' '}
              <strong className="text-[#161326]">{job.company}</strong>.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <Link
                href="/candidate/applications"
                className="w-full py-2.5 rounded-xl bg-[#6b21d6] hover:bg-[#4c1d95] text-white text-[13px] font-semibold"
              >
                View Application
              </Link>
              <button
                type="button"
                onClick={() => setShowSuccess(false)}
                className="w-full py-2.5 rounded-xl border border-[#6b21d6] text-[#6b21d6] text-[13px] font-semibold cursor-pointer"
              >
                Explore More Jobs
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
