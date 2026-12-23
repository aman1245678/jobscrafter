'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function CompanyProfilePage() {
  const { company, updateCompany } = useStore();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(company.name);
  const [industry, setIndustry] = useState(company.industry);
  const [website, setWebsite] = useState(company.website);
  const [location, setLocation] = useState(company.location);
  const [about, setAbout] = useState(company.about);

  const save = () => {
    updateCompany({ name, industry, website, location, about });
    setEditing(false);
  };

  return (
    <DashboardShell portal="employer">
      <div className="bg-white rounded-2xl border border-[#eae6f4] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#eae6f4]">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#dbeafe] text-[#2563eb] font-black text-xl flex items-center justify-center">
              DJ
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#161326]">{company.name}</h1>
              <p className="text-[12.5px] text-[#6e6b80]">{company.industry}</p>
              <p className="text-[12px] text-[#6e6b80] flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5" /> {company.location}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => (editing ? save() : setEditing(true))}
            className="px-4 py-2 rounded-xl border border-[#6b21d6] text-[#6b21d6] hover:bg-[#f3eeff] text-[12.5px] font-semibold cursor-pointer self-start"
          >
            {editing ? 'Save Changes' : 'Edit Profile'}
          </button>
        </div>

        <div>
          <h2 className="text-[15px] font-extrabold text-[#161326] mb-3">Company Details</h2>
          {editing ? (
            <div className="grid sm:grid-cols-2 gap-3.5 max-w-xl text-[13px]">
              {[
                ['Company Name', name, setName],
                ['Industry', industry, setIndustry],
                ['Website', website, setWebsite],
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
              <div className="sm:col-span-2">
                <label className="block text-[11.5px] font-semibold text-[#6e6b80] mb-1">
                  About
                </label>
                <textarea
                  rows={3}
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
                />
              </div>
            </div>
          ) : (
            <dl className="divide-y divide-[#f3eeff] text-[13px] max-w-xl">
              {[
                ['Company Name', company.name],
                ['Industry', company.industry],
                ['Website', company.website],
                ['Location', company.location],
                ['Current Plan', company.plan],
              ].map(([k, v]) => (
                <div key={k} className="py-2.5 flex justify-between">
                  <dt className="text-[#6e6b80]">{k}</dt>
                  <dd className="font-semibold text-[#161326]">{v}</dd>
                </div>
              ))}
              <div className="pt-3">
                <dt className="text-[#6e6b80] mb-1">About</dt>
                <dd className="text-[#4b4760] leading-relaxed">{company.about}</dd>
              </div>
            </dl>
          )}
        </div>

        <div className="pt-2">
          <Link
            href="/employer/pricing"
            className="text-[12.5px] font-semibold text-[#6b21d6] hover:underline"
          >
            Manage or Upgrade Hiring Plan →
          </Link>
        </div>
      </div>
    </DashboardShell>
  );
}
