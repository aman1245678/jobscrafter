'use client';

import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function AdminReportsPage() {
  const { tickets, resolveTicket } = useStore();

  const planStats = [
    { name: 'Starter (₹999/mo)', active: 84, revenue: '₹83,916' },
    { name: 'Professional (₹1,999/mo)', active: 142, revenue: '₹2,83,858' },
    { name: 'Business (₹3,999/mo)', active: 29, revenue: '₹1,15,971' },
  ];

  return (
    <DashboardShell portal="admin">
      <div className="space-y-5">
        <div className="bg-white rounded-2xl border border-[#eae6f4] p-5">
          <h1 className="text-xl font-extrabold text-[#161326]">Revenue & Subscriptions</h1>
          <div className="mt-4 grid sm:grid-cols-3 gap-3.5">
            {planStats.map((p) => (
              <div
                key={p.name}
                className="p-4 rounded-xl bg-[#f7f5fc] border border-[#eae6f4]"
              >
                <p className="text-[12px] font-semibold text-[#6e6b80]">{p.name}</p>
                <p className="text-xl font-extrabold text-[#161326] mt-1">{p.revenue}</p>
                <p className="text-[11.5px] text-[#16a34a] font-semibold mt-0.5">
                  {p.active} Active Companies
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#eae6f4] p-5">
          <h2 className="text-[16px] font-extrabold text-[#161326]">
            Support Tickets & Job Reports
          </h2>
          <div className="mt-4 space-y-3">
            {tickets.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-xl border border-[#eae6f4] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#f3eeff] text-[#6b21d6] text-[10.5px] font-bold">
                      {t.category}
                    </span>
                    <p className="text-[13.5px] font-bold text-[#161326]">{t.subject}</p>
                  </div>
                  <p className="text-[12px] text-[#4b4760] mt-1">{t.message}</p>
                  <p className="text-[11px] text-[#6e6b80] mt-1">
                    From: {t.userEmail} • {t.createdAt}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={t.status}
                    onChange={(e) =>
                      resolveTicket(
                        t.id,
                        e.target.value as 'Open' | 'In Progress' | 'Resolved',
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border border-[#eae6f4] text-[12px] font-semibold bg-white"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
