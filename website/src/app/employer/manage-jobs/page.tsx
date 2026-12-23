'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Eye, Trash2 } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function ManageJobsPage() {
  const { jobs, deleteJob } = useStore();
  const [tab, setTab] = useState<'All' | 'Active' | 'Expired' | 'Draft'>('All');

  const tabs: Array<typeof tab> = ['All', 'Active', 'Expired', 'Draft'];
  const visible = tab === 'All' ? jobs : jobs.filter((j) => j.status === tab);

  const badge = (status: string) => {
    if (status === 'Active') return 'bg-[#dcfce7] text-[#16a34a]';
    if (status === 'Expired') return 'bg-[#fee2e2] text-[#dc2626]';
    return 'bg-[#fef3c7] text-[#d97706]';
  };

  return (
    <DashboardShell portal="employer">
      <div className="bg-white rounded-2xl border border-[#eae6f4] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1 className="text-xl font-extrabold text-[#161326]">Manage Jobs</h1>
          <Link
            href="/employer/post-job"
            className="bg-[#6b21d6] hover:bg-[#4c1d95] text-white text-[12.5px] font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 self-start"
          >
            <Plus className="w-4 h-4" /> Post a Job
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {tabs.map((t) => {
            const count = t === 'All' ? jobs.length : jobs.filter((j) => j.status === t).length;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                  tab === t
                    ? 'bg-[#6b21d6] text-white'
                    : 'bg-[#f7f5fc] text-[#4b4760] hover:bg-[#f3eeff]'
                }`}
              >
                {t === 'All' ? `All Jobs (${count})` : `${t} (${count})`}
              </button>
            );
          })}
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#eae6f4] text-[12px] text-[#6e6b80]">
                <th className="py-2.5 pr-4">Job Title</th>
                <th className="py-2.5 px-3">Applications</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f3eeff]">
              {visible.map((j) => (
                <tr key={j.id}>
                  <td className="py-3 pr-4">
                    <p className="font-bold text-[#161326]">{j.title}</p>
                    <p className="text-[11.5px] text-[#6e6b80]">{j.location}</p>
                  </td>
                  <td className="py-3 px-3 font-semibold">{j.applicationsCount}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badge(j.status)}`}>
                      {j.status}
                    </span>
                  </td>
                  <td className="py-3 pl-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href="/employer/candidates"
                        className="p-1.5 rounded-lg hover:bg-[#f3eeff] text-[#6b21d6]"
                        title="View Applicants"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteJob(j.id)}
                        className="p-1.5 rounded-lg hover:bg-[#fee2e2] text-[#dc2626] cursor-pointer"
                        title="Delete Job"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
