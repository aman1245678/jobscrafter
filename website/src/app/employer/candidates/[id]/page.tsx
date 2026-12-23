'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { MapPin, Briefcase, Wallet, Download, Calendar } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function CandidateProfileEmployerViewPage() {
  const { id } = useParams<{ id: string }>();
  const { candidates, shortlistedIds, toggleShortlist, interviews, scheduleInterview } = useStore();
  const [tab, setTab] = useState<'Resume' | 'Contact Info' | 'Applied For'>('Resume');
  const [showSchedule, setShowSchedule] = useState(false);
  const [ivDate, setIvDate] = useState('20 Dec 2026, 11:00 AM');
  const [ivMode, setIvMode] = useState('In-Person');
  const [ivNote, setIvNote] = useState('Bring updated resume and driving license.');

  const c = candidates.find((x) => x.id === id) || candidates[0];
  const isShort = shortlistedIds.includes(c.id);
  const scheduled = interviews[c.id];

  return (
    <DashboardShell portal="employer">
      <div className="bg-white rounded-2xl border border-[#eae6f4] p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#eae6f4]">
          <div className="flex items-center gap-4">
            <img
              src="/images/avatar_deepak.jpg"
              alt={c.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-[#f3eeff]"
            />
            <div>
              <h1 className="text-lg font-extrabold text-[#161326]">{c.name}</h1>
              <p className="text-[13px] text-[#6e6b80]">{c.role}</p>
              <div className="flex flex-wrap gap-3 mt-1.5 text-[12px] text-[#6e6b80]">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {c.location}
                </span>
                <span className="flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5" /> {c.experience}
                </span>
                <span className="flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5" /> {c.expectedSalary}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => toggleShortlist(c.id)}
              className={`px-4 py-2 rounded-xl text-[12.5px] font-semibold cursor-pointer ${
                isShort
                  ? 'bg-[#16a34a] text-white'
                  : 'bg-[#6b21d6] hover:bg-[#4c1d95] text-white'
              }`}
            >
              {isShort ? 'Shortlisted ✓' : 'Shortlist'}
            </button>
            <button
              type="button"
              onClick={() => setShowSchedule(true)}
              className="px-4 py-2 rounded-xl border border-[#6b21d6] text-[#6b21d6] hover:bg-[#f3eeff] text-[12.5px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Calendar className="w-4 h-4" /> {scheduled ? 'Interview Set ✓' : 'Schedule Interview'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl border border-[#eae6f4] hover:border-[#6b21d6] text-[12.5px] font-semibold text-[#161326] flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" /> Download Resume
            </button>
          </div>
        </div>

        <div className="flex gap-6 border-b border-[#eae6f4] mt-3 text-[13px] font-semibold">
          {(['Resume', 'Contact Info', 'Applied For'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`py-2.5 border-b-2 cursor-pointer ${
                tab === t
                  ? 'border-[#6b21d6] text-[#6b21d6]'
                  : 'border-transparent text-[#6e6b80]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="pt-5 text-[13px] space-y-4">
          {tab === 'Resume' && (
            <>
              <div>
                <h2 className="font-bold text-[#161326] mb-1">About</h2>
                <p className="text-[#4b4760] leading-relaxed">{c.about}</p>
              </div>
              <div>
                <h2 className="font-bold text-[#161326] mb-2">Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {c.skills.map((s) => (
                    <span
                      key={s}
                      className="px-3 py-1 rounded-full bg-[#f3eeff] text-[#6b21d6] text-[12px] font-semibold"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'Contact Info' && (
            <dl className="divide-y divide-[#f3eeff] max-w-md">
              {[
                ['Email', c.email],
                ['Phone', c.phone],
                ['Location', c.location],
                ['Expected Salary', c.expectedSalary],
              ].map(([k, v]) => (
                <div key={k} className="py-2.5 flex justify-between">
                  <dt className="text-[#6e6b80]">{k}</dt>
                  <dd className="font-semibold text-[#161326]">{v}</dd>
                </div>
              ))}
            </dl>
          )}

          {tab === 'Applied For' && (
            <div className="p-4 rounded-xl bg-[#f7f5fc] border border-[#eae6f4] max-w-md">
              <p className="font-bold text-[#161326]">{c.role}</p>
              <p className="text-[12px] text-[#6e6b80] mt-0.5">
                Applied {c.timeAgo} • {c.location}
              </p>
            </div>
          )}
        </div>
      </div>

      {showSchedule && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3.5 shadow-2xl">
            <h3 className="text-lg font-extrabold text-[#161326]">
              Schedule Interview — {c.name}
            </h3>
            <div className="text-[13px] space-y-3">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#6e6b80] mb-1">
                  Date & Time
                </label>
                <input
                  value={ivDate}
                  onChange={(e) => setIvDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#6e6b80] mb-1">
                  Interview Mode
                </label>
                <select
                  value={ivMode}
                  onChange={(e) => setIvMode(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
                >
                  <option>In-Person</option>
                  <option>Video Call (Google Meet)</option>
                  <option>Phone Call</option>
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#6e6b80] mb-1">
                  Instructions / Location
                </label>
                <textarea
                  rows={2}
                  value={ivNote}
                  onChange={(e) => setIvNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSchedule(false)}
                className="px-4 py-2 rounded-xl border border-[#eae6f4] text-[12.5px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  scheduleInterview(c.id, c.name, {
                    date: ivDate,
                    mode: ivMode,
                    note: ivNote,
                  });
                  setShowSchedule(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#6b21d6] text-white text-[12.5px] font-semibold cursor-pointer"
              >
                Confirm & Notify
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
