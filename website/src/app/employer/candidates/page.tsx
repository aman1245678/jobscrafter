'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Eye, Sparkles, CheckCircle2 } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

function computeClientAts(skills: string[], experience: string, location: string) {
  const target = ['driving', 'route', 'customer', 'communication', 'sales', 'navigation'];
  const lower = [...skills, experience].join(' ').toLowerCase();
  const matched = target.filter((k) => lower.includes(k));
  const missing = target.filter((k) => !lower.includes(k)).slice(0, 3);
  const skillPts = Math.round((matched.length / 3) * 55);
  const expPts = experience.toLowerCase().includes('year') ? 25 : 14;
  const locPts = location.toLowerCase().includes('patna') ? 20 : 10;
  const score = Math.min(98, Math.max(42, skillPts + expPts + locPts));
  return { score, matched, missing };
}

export default function EmployerCandidatesPage() {
  const { candidates, shortlistedIds, toggleShortlist, autoShortlistByScore } = useStore();
  const [minScore, setMinScore] = useState(75);
  const [toast, setToast] = useState('');

  const ranked = useMemo(() => {
    return candidates
      .map((c) => ({
        candidate: c,
        ats: computeClientAts(c.skills, c.experience, c.location),
      }))
      .sort((a, b) => b.ats.score - a.ats.score);
  }, [candidates]);

  const handleAutoShortlist = () => {
    const scoresMap: Record<string, number> = {};
    for (const r of ranked) scoresMap[r.candidate.id] = r.ats.score;
    const count = autoShortlistByScore(minScore, scoresMap);
    setToast(`Auto-shortlisted ${count} candidate(s) with ATS score ≥ ${minScore}%!`);
    setTimeout(() => setToast(''), 3500);
  };

  return (
    <DashboardShell portal="employer">
      <div className="space-y-4">
        {/* ATS Resume Auto-Shortlist Bar */}
        <div className="bg-gradient-to-r from-[#4c1d95] to-[#6b21d6] rounded-2xl p-5 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-[#facc15] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> ATS Smart Resume Shortlisting
            </p>
            <h1 className="text-lg font-extrabold mt-0.5">
              Candidates Ranked by Resume Match Score
            </h1>
            <p className="text-[12px] text-white/80">
              Automatically scores skills, experience & location — shortlist top resumes in 1 click.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-white/15 px-3.5 py-2.5 rounded-xl">
            <label className="text-[12px] font-semibold">
              Min Score: <span className="text-[#facc15] font-extrabold">{minScore}%</span>
            </label>
            <input
              type="range"
              min={50}
              max={95}
              step={5}
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="w-24 accent-[#facc15]"
            />
            <button
              type="button"
              onClick={handleAutoShortlist}
              className="bg-white text-[#4c1d95] hover:bg-[#f3eeff] text-[12px] font-bold px-3.5 py-1.5 rounded-lg cursor-pointer"
            >
              Auto-Shortlist
            </button>
          </div>
        </div>

        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-[#dcfce7] text-[#16a34a] text-[12.5px] font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {toast}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#eae6f4] p-5">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-bold text-[#161326]">
              Showing {ranked.length} Ranked Applicants
            </p>
            <span className="text-[11.5px] text-[#6e6b80]">Sorted by ATS Match ↓</span>
          </div>

          <div className="mt-4 divide-y divide-[#f3eeff]">
            {ranked.map(({ candidate: c, ats }) => {
              const isShort = shortlistedIds.includes(c.id);
              const badgeColor =
                ats.score >= 75
                  ? 'bg-[#dcfce7] text-[#16a34a]'
                  : ats.score >= 55
                    ? 'bg-[#fef3c7] text-[#d97706]'
                    : 'bg-[#fee2e2] text-[#dc2626]';
              return (
                <div
                  key={c.id}
                  className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-full bg-[#f3eeff] text-[#6b21d6] font-bold text-xs flex items-center justify-center shrink-0">
                      {c.initials}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/employer/candidates/${c.id}`}
                          className="text-[14.5px] font-bold text-[#161326] hover:text-[#6b21d6]"
                        >
                          {c.name}
                        </Link>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${badgeColor}`}>
                          {ats.score}% ATS Match
                        </span>
                      </div>
                      <p className="text-[12px] text-[#6e6b80]">
                        {c.location} • {c.experience} • {c.role}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {c.skills.map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-md bg-[#f7f5fc] border border-[#eae6f4] text-[10.5px] font-medium text-[#4b4760]"
                          >
                            ✓ {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleShortlist(c.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-[12px] font-semibold transition cursor-pointer ${
                        isShort
                          ? 'bg-[#16a34a] text-white'
                          : 'bg-[#6b21d6] hover:bg-[#4c1d95] text-white'
                      }`}
                    >
                      {isShort ? 'Shortlisted ✓' : 'Shortlist'}
                    </button>
                    <Link
                      href={`/employer/candidates/${c.id}`}
                      className="p-2 rounded-lg border border-[#eae6f4] hover:border-[#6b21d6] text-[#6e6b80] hover:text-[#6b21d6]"
                      title="View Resume & Schedule Interview"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
