'use client';

import Link from 'next/link';
import { FileText, CheckCircle2, Calendar, Bookmark, MapPin, Briefcase } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function CandidateDashboardPage() {
  const { profile, jobs, applications, savedJobIds } = useStore();
  const shortlisted = applications.filter((a) => a.status === 'Shortlisted').length;
  const interview = applications.filter((a) => a.status === 'Interview').length;

  const stats = [
    {
      label: 'Applied Jobs',
      value: applications.length + 8,
      icon: FileText,
      cardBg: 'bg-[#f4f0ff] border-[#e6dcff]',
      iconColor: 'text-[#6b21d6]',
    },
    {
      label: 'Shortlisted',
      value: shortlisted + 2,
      icon: CheckCircle2,
      cardBg: 'bg-[#ecfdf3] border-[#d1fadf]',
      iconColor: 'text-[#16a34a]',
    },
    {
      label: 'Interview',
      value: interview,
      icon: Calendar,
      cardBg: 'bg-[#fffbeb] border-[#fef0c7]',
      iconColor: 'text-[#d97706]',
    },
    {
      label: 'Saved Jobs',
      value: savedJobIds.length + 6,
      icon: Bookmark,
      cardBg: 'bg-[#f0f7ff] border-[#dbeafe]',
      iconColor: 'text-[#2563eb]',
    },
  ];

  return (
    <DashboardShell portal="candidate">
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-extrabold text-[#161326]">Dashboard</h1>
          <p className="text-[13px] text-[#6e6b80]">
            Welcome back, {profile.name.split(' ')[0]}!
          </p>
        </div>

        {/* 4 Soft-Tinted Vertical Stat Cards (exact match to design #6) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className={`rounded-2xl border p-4 flex flex-col justify-between ${s.cardBg}`}
              >
                <Icon className={`w-5 h-5 ${s.iconColor}`} />
                <div className="mt-3">
                  <p className="text-2xl font-extrabold text-[#161326] leading-none">{s.value}</p>
                  <p className="text-[12px] font-medium text-[#4b4760] mt-1">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Recommended Jobs */}
        <div className="bg-white rounded-2xl border border-[#eae6f4] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-extrabold text-[#161326]">
              Recommended Jobs for You
            </h2>
            <Link
              href="/jobs"
              className="text-[12.5px] font-semibold text-[#6b21d6] hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {jobs
              .filter((j) => j.status === 'Active')
              .slice(0, 4)
              .map((job) => (
                <div
                  key={job.id}
                  className="p-3.5 rounded-xl border border-[#eae6f4] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-extrabold text-xs shrink-0"
                      style={{ backgroundColor: job.logoBg }}
                    >
                      {job.logoText}
                    </div>
                    <div>
                      <p className="text-[14px] font-bold text-[#161326]">{job.title}</p>
                      <p className="text-[12px] text-[#6e6b80]">{job.company}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-[11.5px] text-[#6e6b80]">
                        <span className="font-semibold text-[#161326]">{job.salary}</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {job.city}
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-3 h-3" /> {job.jobType}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/jobs/${job.id}`}
                    className="bg-[#6b21d6] hover:bg-[#4c1d95] text-white text-[12px] font-semibold px-4 py-2 rounded-lg text-center shrink-0"
                  >
                    Apply Now
                  </Link>
                </div>
              ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
