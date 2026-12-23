'use client';

import Link from 'next/link';
import { Bookmark, MapPin, Briefcase } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function CandidateSavedJobsPage() {
  const { jobs, savedJobIds, toggleSaveJob } = useStore();
  const savedJobs = jobs.filter((j) => savedJobIds.includes(j.id));

  return (
    <DashboardShell portal="candidate">
      <div className="bg-white rounded-2xl border border-[#eae6f4] p-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-[#161326]">Saved Jobs</h1>
            <p className="text-[12.5px] text-[#6e6b80]">
              {savedJobs.length} bookmarked jobs ready to apply
            </p>
          </div>
          <Link href="/jobs" className="text-[12.5px] font-semibold text-[#6b21d6] hover:underline">
            Browse More Jobs →
          </Link>
        </div>

        <div className="mt-5 space-y-3">
          {savedJobs.length === 0 ? (
            <p className="text-center py-10 text-[13px] text-[#6e6b80]">
              No saved jobs yet. Bookmark jobs from Find Jobs to see them here.
            </p>
          ) : (
            savedJobs.map((job) => (
              <div
                key={job.id}
                className="p-4 rounded-xl border border-[#eae6f4] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-extrabold text-xs shrink-0"
                    style={{ backgroundColor: job.logoBg }}
                  >
                    {job.logoText}
                  </div>
                  <div>
                    <Link
                      href={`/jobs/${job.id}`}
                      className="text-[14px] font-bold text-[#161326] hover:text-[#6b21d6]"
                    >
                      {job.title}
                    </Link>
                    <p className="text-[12px] text-[#6e6b80]">{job.company}</p>
                    <div className="flex flex-wrap gap-3 mt-1 text-[11.5px] text-[#6e6b80]">
                      <span className="font-semibold text-[#161326]">{job.salary}</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {job.city}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-3 h-3" /> {job.jobType}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleSaveJob(job.id)}
                    className="p-2 rounded-lg border border-[#eae6f4] text-[#6b21d6] hover:bg-[#f3eeff] cursor-pointer"
                    title="Remove Bookmark"
                  >
                    <Bookmark className="w-4 h-4" fill="currentColor" />
                  </button>
                  <Link
                    href={`/jobs/${job.id}`}
                    className="bg-[#6b21d6] hover:bg-[#4c1d95] text-white text-[12px] font-semibold px-4 py-2 rounded-lg"
                  >
                    Apply Now
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
