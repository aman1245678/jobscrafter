'use client';

import Link from 'next/link';
import {
  Users,
  Building2,
  Briefcase,
  IndianRupee,
  Flag,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function AdminDashboardPage() {
  const { adminUsers, jobs, tickets, toggleVerifyUser } = useStore();
  const candidatesCount = adminUsers.filter((u) => u.role === 'CANDIDATE').length;
  const employersCount = adminUsers.filter((u) => u.role === 'EMPLOYER').length;
  const openTickets = tickets.filter((t) => t.status !== 'Resolved').length;
  const activeJobs = jobs.filter((j) => j.status === 'Active').length;

  const stats = [
    {
      label: 'Total Candidates',
      value: `${candidatesCount + 10420}`,
      icon: Users,
      cardBg: 'bg-[#f4f0ff] border-[#e6dcff]',
      iconColor: 'text-[#6b21d6]',
    },
    {
      label: 'Registered Employers',
      value: `${employersCount + 340}`,
      icon: Building2,
      cardBg: 'bg-[#f0f7ff] border-[#dbeafe]',
      iconColor: 'text-[#2563eb]',
    },
    {
      label: 'Active Jobs',
      value: `${activeJobs + 128}`,
      icon: Briefcase,
      cardBg: 'bg-[#ecfdf3] border-[#d1fadf]',
      iconColor: 'text-[#16a34a]',
    },
    {
      label: 'Monthly Revenue',
      value: '₹4.85L',
      icon: IndianRupee,
      cardBg: 'bg-[#fffbeb] border-[#fef0c7]',
      iconColor: 'text-[#d97706]',
    },
  ];

  return (
    <DashboardShell portal="admin">
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-[#161326]">Admin Dashboard</h1>
            <p className="text-[12.5px] text-[#6e6b80]">
              Platform overview, verifications, moderation & revenue analytics
            </p>
          </div>
          <Link
            href="/admin/reports"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#fee2e2] text-[#dc2626] text-[12px] font-bold self-start"
          >
            <Flag className="w-3.5 h-3.5" /> {openTickets} Open Tickets
          </Link>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className={`rounded-2xl border p-4 ${s.cardBg}`}>
                <Icon className={`w-5 h-5 ${s.iconColor}`} />
                <p className="mt-3 text-2xl font-extrabold text-[#161326] leading-none">
                  {s.value}
                </p>
                <p className="text-[12px] font-medium text-[#4b4760] mt-1">{s.label}</p>
              </div>
            );
          })}
        </div>

        {/* Pending Employer Verifications + Recent Support Tickets */}
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#eae6f4] p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-extrabold text-[#161326]">
                Recent Accounts & Verification
              </h2>
              <Link
                href="/admin/users"
                className="text-[12px] font-semibold text-[#6b21d6] flex items-center gap-1"
              >
                Manage All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-[#f3eeff]">
              {adminUsers.map((u) => (
                <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[13.5px] font-bold text-[#161326] flex items-center gap-1.5">
                      {u.companyName || u.name}
                      {u.isVerified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#16a34a]" />
                      )}
                    </p>
                    <p className="text-[11.5px] text-[#6e6b80]">
                      {u.role} • {u.email} • {u.location}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleVerifyUser(u.id)}
                    className={`px-3 py-1 rounded-lg text-[11.5px] font-semibold cursor-pointer ${
                      u.isVerified
                        ? 'bg-[#dcfce7] text-[#16a34a]'
                        : 'bg-[#6b21d6] text-white'
                    }`}
                  >
                    {u.isVerified ? 'Verified' : 'Verify Now'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#eae6f4] p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-extrabold text-[#161326]">Support & Reports</h2>
              <Link href="/admin/reports" className="text-[12px] font-semibold text-[#6b21d6]">
                View All
              </Link>
            </div>
            <div className="space-y-2.5">
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl bg-[#f7f5fc] border border-[#eae6f4]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[12.5px] font-bold text-[#161326] truncate">
                      {t.subject}
                    </p>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        t.status === 'Resolved'
                          ? 'bg-[#dcfce7] text-[#16a34a]'
                          : t.status === 'In Progress'
                            ? 'bg-[#fef3c7] text-[#d97706]'
                            : 'bg-[#fee2e2] text-[#dc2626]'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#6e6b80] mt-1">
                    {t.category} • {t.userEmail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
