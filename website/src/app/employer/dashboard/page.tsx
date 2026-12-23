'use client';

import Link from 'next/link';
import { Briefcase, Users, CheckCircle2, UserCheck, Plus } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function EmployerDashboardPage() {
  const { company, jobs, candidates, shortlistedIds } = useStore();

  const stats = [
    {
      label: 'Total Jobs',
      value: jobs.length + 12,
      icon: Briefcase,
      cardBg: 'bg-[#f4f0ff] border-[#e6dcff]',
      iconColor: 'text-[#6b21d6]',
    },
    {
      label: 'Applications',
      value: 142,
      icon: Users,
      cardBg: 'bg-[#f0f7ff] border-[#dbeafe]',
      iconColor: 'text-[#2563eb]',
    },
    {
      label: 'Shortlisted',
      value: shortlistedIds.length + 11,
      icon: CheckCircle2,
      cardBg: 'bg-[#ecfdf3] border-[#d1fadf]',
      iconColor: 'text-[#16a34a]',
    },
    {
      label: 'Hired',
      value: 4,
      icon: UserCheck,
      cardBg: 'bg-[#fffbeb] border-[#fef0c7]',
      iconColor: 'text-[#d97706]',
    },
  ];

  return (
    <DashboardShell portal="employer">
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#161326]">Dashboard</h1>
            <p className="text-[13px] text-[#6e6b80]">Welcome, {company.name}</p>
          </div>
          <Link
            href="/employer/post-job"
            className="bg-[#6b21d6] hover:bg-[#4c1d95] text-white text-[12.5px] font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 self-start"
          >
            <Plus className="w-4 h-4" /> Post a Job
          </Link>
        </div>

        {/* 4 Soft-Tinted Vertical Stat Cards (exact match to design #3) */}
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

        {/* Recent Applications */}
        <div className="bg-white rounded-2xl border border-[#eae6f4] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[15px] font-extrabold text-[#161326]">Recent Applications</h2>
            <Link
              href="/employer/candidates"
              className="text-[12.5px] font-semibold text-[#6b21d6] hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="divide-y divide-[#f3eeff]">
            {candidates.map((c) => (
              <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/images/avatar_deepak.jpg"
                    alt={c.name}
                    className="w-10 h-10 rounded-full object-cover border border-[#eae6f4]"
                  />
                  <div>
                    <p className="text-[13.5px] font-bold text-[#161326]">{c.name}</p>
                    <p className="text-[12px] text-[#6e6b80]">
                      {c.role} • {c.timeAgo}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/employer/candidates/${c.id}`}
                  className="px-3.5 py-1.5 rounded-lg border border-[#eae6f4] hover:border-[#6b21d6] text-[12px] font-semibold text-[#161326]"
                >
                  View
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
