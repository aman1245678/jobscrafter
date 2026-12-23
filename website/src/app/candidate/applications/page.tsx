'use client';

import { useState } from 'react';
import Link from 'next/link';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function CandidateApplicationsPage() {
  const { applications } = useStore();
  const [filter, setFilter] = useState<'All' | 'Shortlisted' | 'Interview' | 'Rejected'>('All');

  const tabs: Array<typeof filter> = ['All', 'Shortlisted', 'Interview', 'Rejected'];
  const visible =
    filter === 'All' ? applications : applications.filter((a) => a.status === filter);

  const badgeStyle = (status: string) => {
    if (status === 'Shortlisted') return 'bg-[#dcfce7] text-[#16a34a]';
    if (status === 'Interview') return 'bg-[#dbeafe] text-[#2563eb]';
    if (status === 'Rejected') return 'bg-[#fee2e2] text-[#dc2626]';
    return 'bg-[#fef3c7] text-[#d97706]';
  };

  return (
    <DashboardShell portal="candidate">
      <div className="bg-white rounded-2xl border border-[#eae6f4] p-5">
        <h1 className="text-xl font-extrabold text-[#161326]">My Applications</h1>

        <div className="mt-4 flex flex-wrap gap-2">
          {tabs.map((t) => {
            const count =
              t === 'All'
                ? applications.length
                : applications.filter((a) => a.status === t).length;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setFilter(t)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer transition ${
                  filter === t
                    ? 'bg-[#6b21d6] text-white'
                    : 'bg-[#f7f5fc] text-[#4b4760] hover:bg-[#f3eeff]'
                }`}
              >
                {t} ({count})
              </button>
            );
          })}
        </div>

        <div className="mt-5 space-y-3">
          {visible.map((app) => (
            <Link
              key={app.id}
              href={`/jobs/${app.job.id}`}
              className="p-4 rounded-xl border border-[#eae6f4] hover:border-[#6b21d6] transition flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-extrabold text-xs shrink-0"
                  style={{ backgroundColor: app.job.logoBg }}
                >
                  {app.job.logoText}
                </div>
                <div>
                  <p className="text-[14px] font-bold text-[#161326]">{app.job.title}</p>
                  <p className="text-[12px] text-[#6e6b80]">{app.job.company}</p>
                  <p className="text-[11.5px] text-[#6e6b80] mt-0.5">
                    Applied on: {app.appliedOn}
                  </p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-[11.5px] font-bold shrink-0 ${badgeStyle(
                  app.status,
                )}`}
              >
                {app.status}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
