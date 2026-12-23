'use client';

import { useState } from 'react';
import { Search, CheckCircle2, Ban, Trash2 } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function AdminUsersPage() {
  const { adminUsers, toggleVerifyUser, toggleSuspendUser, deleteAdminUser } = useStore();
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'CANDIDATE' | 'EMPLOYER'>('ALL');
  const [search, setSearch] = useState('');

  const visible = adminUsers.filter((u) => {
    const mr = roleFilter === 'ALL' || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const mq =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.companyName || '').toLowerCase().includes(q);
    return mr && mq;
  });

  return (
    <DashboardShell portal="admin">
      <div className="bg-white rounded-2xl border border-[#eae6f4] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#161326]">Users & Verification</h1>
            <p className="text-[12.5px] text-[#6e6b80]">
              Verify employers, manage candidate accounts, or suspend suspicious profiles
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#eae6f4]">
            <Search className="w-4 h-4 text-[#6e6b80]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user or email..."
              className="text-[12.5px] outline-none w-44"
            />
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          {(['ALL', 'CANDIDATE', 'EMPLOYER'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer ${
                roleFilter === r
                  ? 'bg-[#6b21d6] text-white'
                  : 'bg-[#f7f5fc] text-[#4b4760]'
              }`}
            >
              {r === 'ALL' ? 'All Users' : r === 'CANDIDATE' ? 'Candidates' : 'Employers'}
            </button>
          ))}
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#eae6f4] text-[#6e6b80]">
                <th className="py-2.5 pr-3">User / Company</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f3eeff]">
              {visible.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-3">
                    <p className="font-bold text-[#161326]">{u.companyName || u.name}</p>
                    <p className="text-[11.5px] text-[#6e6b80]">
                      {u.email} • {u.location}
                    </p>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#f3eeff] text-[#6b21d6] text-[11px] font-bold">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    {u.isSuspended ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#fee2e2] text-[#dc2626] text-[11px] font-bold">
                        Suspended
                      </span>
                    ) : u.isVerified ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#dcfce7] text-[#16a34a] text-[11px] font-bold">
                        Verified
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#fef3c7] text-[#d97706] text-[11px] font-bold">
                        Pending KYC
                      </span>
                    )}
                  </td>
                  <td className="py-3 pl-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleVerifyUser(u.id)}
                        className="p-1.5 rounded-lg hover:bg-[#dcfce7] text-[#16a34a] cursor-pointer"
                        title="Toggle Verified"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSuspendUser(u.id)}
                        className="p-1.5 rounded-lg hover:bg-[#fef3c7] text-[#d97706] cursor-pointer"
                        title="Suspend / Unsuspend"
                      >
                        <Ban className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAdminUser(u.id)}
                        className="p-1.5 rounded-lg hover:bg-[#fee2e2] text-[#dc2626] cursor-pointer"
                        title="Delete User"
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
