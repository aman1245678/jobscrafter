'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, MapPin, Briefcase, Bookmark } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { useStore } from '@/lib/store';

function FindJobsContent() {
  const params = useSearchParams();
  const { jobs, savedJobIds, toggleSaveJob } = useStore();
  const [query, setQuery] = useState(params.get('q') || '');
  const [city, setCity] = useState(params.get('city') || '');
  const [types, setTypes] = useState<string[]>([]);
  const [exps, setExps] = useState<string[]>([]);
  const [sort, setSort] = useState<'Newest' | 'Salary'>('Newest');

  const toggleItem = (list: string[], setList: (v: string[]) => void, val: string) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const filtered = jobs
    .filter((j) => j.status === 'Active')
    .filter((j) => {
      const q = query.trim().toLowerCase();
      const c = city.trim().toLowerCase();
      const mq =
        !q ||
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.category.toLowerCase().includes(q);
      const mc = !c || j.location.toLowerCase().includes(c);
      const mt = types.length === 0 || types.includes(j.jobType);
      const me = exps.length === 0 || exps.includes(j.experience);
      return mq && mc && mt && me;
    });

  return (
    <div className="min-h-screen bg-[#f7f5fc]">
      <Navbar portal="candidate" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7">
        <h1 className="text-2xl font-extrabold text-[#161326]">Find Jobs</h1>

        {/* Search Bar */}
        <div className="mt-4 bg-white p-3 rounded-xl border border-[#eae6f4] flex flex-col sm:flex-row gap-2.5">
          <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded-lg border border-[#eae6f4]">
            <Search className="w-4 h-4 text-[#6e6b80]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Job title, company or keyword..."
              className="w-full text-[13px] outline-none"
            />
          </div>
          <div className="flex items-center gap-2 sm:w-52 px-3 py-2 rounded-lg border border-[#eae6f4]">
            <MapPin className="w-4 h-4 text-[#6b21d6]" />
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Patna"
              className="w-full text-[13px] outline-none"
            />
          </div>
          <button
            type="button"
            className="bg-[#6b21d6] hover:bg-[#4c1d95] text-white text-[13px] font-semibold px-6 py-2 rounded-lg cursor-pointer"
          >
            Search
          </button>
        </div>

        <div className="mt-6 grid md:grid-cols-12 gap-5">
          {/* Left Filters Sidebar */}
          <aside className="md:col-span-3 bg-white rounded-xl border border-[#eae6f4] p-4 self-start">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[14px] font-bold">Filters</h2>
              {(types.length > 0 || exps.length > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setTypes([]);
                    setExps([]);
                  }}
                  className="text-[11.5px] font-semibold text-[#6b21d6] cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="mb-4">
              <p className="text-[12.5px] font-bold text-[#161326] mb-2">Job Type</p>
              {['Full-time', 'Part-time', 'Contract', 'Internship'].map((t) => (
                <label
                  key={t}
                  className="flex items-center gap-2 py-1 text-[12.5px] text-[#4b4760] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={types.includes(t)}
                    onChange={() => toggleItem(types, setTypes, t)}
                    className="accent-[#6b21d6]"
                  />
                  {t}
                </label>
              ))}
            </div>

            <div>
              <p className="text-[12.5px] font-bold text-[#161326] mb-2">Experience</p>
              {['Fresher', '1-3 Years'].map((e) => (
                <label
                  key={e}
                  className="flex items-center gap-2 py-1 text-[12.5px] text-[#4b4760] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={exps.includes(e)}
                    onChange={() => toggleItem(exps, setExps, e)}
                    className="accent-[#6b21d6]"
                  />
                  {e}
                </label>
              ))}
            </div>
          </aside>

          {/* Right Jobs List */}
          <div className="md:col-span-9">
            <div className="flex items-center justify-between mb-3 text-[12.5px]">
              <span className="font-semibold text-[#6e6b80]">
                {filtered.length} Jobs Found
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-[#6e6b80]">Sort:</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as 'Newest' | 'Salary')}
                  className="bg-white border border-[#eae6f4] rounded-lg px-2 py-1 font-semibold text-[12px]"
                >
                  <option value="Newest">Newest</option>
                  <option value="Salary">Salary</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              {filtered.map((job) => {
                const saved = savedJobIds.includes(job.id);
                return (
                  <div
                    key={job.id}
                    className="bg-white rounded-xl border border-[#eae6f4] p-4 hover:border-[#6b21d6] transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-extrabold text-xs shrink-0"
                        style={{ backgroundColor: job.logoBg }}
                      >
                        {job.logoText}
                      </div>
                      <div>
                        <Link
                          href={`/jobs/${job.id}`}
                          className="text-[15px] font-bold text-[#161326] hover:text-[#6b21d6]"
                        >
                          {job.title}
                        </Link>
                        <p className="text-[12.5px] text-[#6e6b80]">{job.company}</p>
                        <p className="text-[13px] font-bold text-[#161326] mt-1">{job.salary}</p>
                        <div className="flex flex-wrap items-center gap-4 mt-1.5 text-[12px] text-[#6e6b80]">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" /> {job.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-3.5 h-3.5" /> {job.jobType}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => toggleSaveJob(job.id)}
                        className={`p-2 rounded-lg border transition cursor-pointer ${
                          saved
                            ? 'border-[#6b21d6] bg-[#f3eeff] text-[#6b21d6]'
                            : 'border-[#eae6f4] text-[#6e6b80] hover:text-[#6b21d6]'
                        }`}
                        aria-label="Save Job"
                      >
                        <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                      </button>
                      <Link
                        href={`/jobs/${job.id}`}
                        className="bg-[#6b21d6] hover:bg-[#4c1d95] text-white text-[12.5px] font-semibold px-4 py-2 rounded-lg transition"
                      >
                        Apply Now
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FindJobsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading jobs...</div>}>
      <FindJobsContent />
    </Suspense>
  );
}
