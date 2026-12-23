'use client';

import { Bell, Calendar, CheckCircle2 } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function CandidateAlertsPage() {
  const { notifications, markAllNotificationsRead } = useStore();

  return (
    <DashboardShell portal="candidate">
      <div className="bg-white rounded-2xl border border-[#eae6f4] p-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-[#161326]">Job Alerts & Notifications</h1>
            <p className="text-[12.5px] text-[#6e6b80]">
              Real-time updates on interviews, shortlists, and matching jobs
            </p>
          </div>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="text-[12px] font-semibold text-[#6b21d6] hover:underline cursor-pointer"
          >
            Mark all as read
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-xl border flex items-start gap-3 ${
                n.isRead
                  ? 'bg-white border-[#eae6f4]'
                  : 'bg-[#f4f0ff] border-[#d9cef5]'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-white border border-[#eae6f4] text-[#6b21d6] flex items-center justify-center shrink-0">
                {n.type === 'interview' ? (
                  <Calendar className="w-4 h-4" />
                ) : n.type === 'status' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#16a34a]" />
                ) : (
                  <Bell className="w-4 h-4" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13.5px] font-bold text-[#161326]">{n.title}</p>
                  <span className="text-[11px] text-[#6e6b80] shrink-0">{n.time}</span>
                </div>
                <p className="text-[12.5px] text-[#4b4760] mt-0.5">{n.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
