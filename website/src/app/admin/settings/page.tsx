'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function AdminSettingsPage() {
  const { platformSettings, savePlatformSettings } = useStore();
  const [siteName, setSiteName] = useState(platformSettings.siteName);
  const [supportEmail, setSupportEmail] = useState(platformSettings.supportEmail);
  const [autoApproveJobs, setAutoApproveJobs] = useState(platformSettings.autoApproveJobs);
  const [maintenanceMode, setMaintenanceMode] = useState(platformSettings.maintenanceMode);
  const [jobExpiryDays, setJobExpiryDays] = useState(String(platformSettings.jobExpiryDays));
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    savePlatformSettings({
      siteName,
      supportEmail,
      autoApproveJobs,
      maintenanceMode,
      jobExpiryDays: Number(jobExpiryDays) || 30,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <DashboardShell portal="admin">
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-[#eae6f4] p-6 max-w-2xl space-y-4"
      >
        <div>
          <h1 className="text-xl font-extrabold text-[#161326]">Platform Settings</h1>
          <p className="text-[12.5px] text-[#6e6b80]">
            Global configuration for Candidate Website, Employer Portal, and Mobile App
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 text-[13px]">
          <div>
            <label className="block text-[11.5px] font-semibold text-[#6e6b80] mb-1">
              Platform Name
            </label>
            <input
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
            />
          </div>
          <div>
            <label className="block text-[11.5px] font-semibold text-[#6e6b80] mb-1">
              Support Email
            </label>
            <input
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
            />
          </div>
          <div>
            <label className="block text-[11.5px] font-semibold text-[#6e6b80] mb-1">
              Default Job Expiry (Days)
            </label>
            <input
              type="number"
              value={jobExpiryDays}
              onChange={(e) => setJobExpiryDays(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#eae6f4]"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#f7f5fc] border border-[#eae6f4] cursor-pointer">
            <div>
              <p className="text-[13px] font-bold text-[#161326]">Auto-Approve Employer Jobs</p>
              <p className="text-[11.5px] text-[#6e6b80]">
                Publish verified employer listings immediately without manual review
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoApproveJobs}
              onChange={(e) => setAutoApproveJobs(e.target.checked)}
              className="w-4 h-4 accent-[#6b21d6]"
            />
          </label>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#f7f5fc] border border-[#eae6f4] cursor-pointer">
            <div>
              <p className="text-[13px] font-bold text-[#161326]">Maintenance Mode</p>
              <p className="text-[11.5px] text-[#6e6b80]">
                Temporarily pause public job applications during upgrades
              </p>
            </div>
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              className="w-4 h-4 accent-[#6b21d6]"
            />
          </label>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#6b21d6] hover:bg-[#4c1d95] text-white text-[13px] font-semibold cursor-pointer"
        >
          {saved ? 'Settings Saved ✓' : 'Save Platform Settings'}
        </button>
      </form>
    </DashboardShell>
  );
}
