'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function CandidateProfilePage() {
  const { profile, updateProfile } = useStore();
  const [tab, setTab] = useState<'Personal Info' | 'Education' | 'Experience' | 'Skills'>(
    'Personal Info',
  );
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [location, setLocation] = useState(profile.location);

  const saveEdit = () => {
    updateProfile({ name, email, phone, location });
    setEditing(false);
  };

  return (
    <DashboardShell portal="candidate">
      <div className="bg-white rounded-2xl border border-[#eae6f4] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#eae6f4]">
          <div className="flex items-center gap-4">
            <img
              src="/images/avatar_deepak.jpg"
              alt={profile.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-[#f3eeff]"
            />
            <div>
              <h1 className="text-lg font-extrabold text-[#161326]">{profile.name}</h1>
              <p className="text-[12.5px] text-[#6e6b80]">{profile.role}</p>
              <div className="mt-2 w-48">
                <p className="text-[11px] font-semibold text-[#16a34a] mb-1">
                  80% Profile Complete
                </p>
                <div className="h-1.5 rounded-full bg-[#eae6f4] overflow-hidden">
                  <div className="h-full w-4/5 bg-[#16a34a] rounded-full" />
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => (editing ? saveEdit() : setEditing(true))}
            className="px-4 py-2 rounded-xl border border-[#6b21d6] text-[#6b21d6] hover:bg-[#f3eeff] text-[12.5px] font-semibold cursor-pointer self-start sm:self-center"
          >
            {editing ? 'Save Profile' : 'Edit Profile'}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-5 border-b border-[#eae6f4] mt-3 text-[13px] font-semibold">
          {(['Personal Info', 'Education', 'Experience', 'Skills'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`py-2.5 border-b-2 transition cursor-pointer ${
                tab === t
                  ? 'border-[#6b21d6] text-[#6b21d6]'
                  : 'border-transparent text-[#6e6b80] hover:text-[#161326]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="pt-5 text-[13px]">
          {tab === 'Personal Info' &&
            (editing ? (
              <div className="grid sm:grid-cols-2 gap-3.5 max-w-xl">
                {[
                  ['Full Name', name, setName],
                  ['Email', email, setEmail],
                  ['Mobile', phone, setPhone],
                  ['Location', location, setLocation],
                ].map(([label, val, setter]) => (
                  <div key={String(label)}>
                    <label className="block text-[11.5px] font-semibold text-[#6e6b80] mb-1">
                      {String(label)}
                    </label>
                    <input
                      value={String(val)}
                      onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <dl className="divide-y divide-[#f3eeff] max-w-lg">
                {[
                  ['Email', profile.email],
                  ['Mobile', profile.phone],
                  ['Location', profile.location],
                  ['Languages', 'Hindi, English'],
                ].map(([k, v]) => (
                  <div key={k} className="py-3 flex justify-between">
                    <dt className="text-[#6e6b80]">{k}</dt>
                    <dd className="font-semibold text-[#161326]">{v}</dd>
                  </div>
                ))}
              </dl>
            ))}

          {tab === 'Education' && (
            <div className="p-4 rounded-xl bg-[#f7f5fc] border border-[#eae6f4] max-w-lg">
              <p className="font-bold text-[#161326]">{profile.education}</p>
              <p className="text-[12px] text-[#6e6b80] mt-1">First Division • 72%</p>
            </div>
          )}

          {tab === 'Experience' && (
            <div className="p-4 rounded-xl bg-[#f7f5fc] border border-[#eae6f4] max-w-lg">
              <p className="font-bold text-[#161326]">{profile.experience}</p>
              <p className="text-[12px] text-[#6e6b80] mt-1">
                Assisted customers on store floor and achieved monthly sales targets.
              </p>
            </div>
          )}

          {tab === 'Skills' && (
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <span
                  key={s}
                  className="px-3 py-1 rounded-full bg-[#f3eeff] text-[#6b21d6] font-semibold text-[12px]"
                >
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
