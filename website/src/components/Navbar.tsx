'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Navbar({ portal = 'candidate' }: { portal?: 'candidate' | 'employer' }) {
  const pathname = usePathname();
  const isEmployer = portal === 'employer';

  const links = isEmployer
    ? [
        { href: '/employer', label: 'Home' },
        { href: '/employer/post-job', label: 'Post a Job' },
        { href: '/employer/pricing', label: 'Pricing' },
        { href: '/employer/dashboard', label: 'Dashboard' },
      ]
    : [
        { href: '/jobs', label: 'Find Jobs' },
        { href: '/employer', label: 'For Employers' },
        { href: '/resume-builder', label: 'Resume Builder' },
        { href: '/candidate/dashboard', label: 'Dashboard' },
      ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#eae6f4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <Link href={isEmployer ? '/employer' : '/'} className="flex items-center shrink-0">
          <img
            src="/images/logo.png"
            alt="Jobscrafter"
            className="h-7 w-auto object-contain"
          />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={
                  active
                    ? 'text-[#6b21d6] font-semibold'
                    : 'text-[#4b4760] hover:text-[#6b21d6] transition-colors'
                }
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          {isEmployer ? (
            <>
              <Link
                href="/"
                className="text-[12.5px] font-medium text-[#4b4760] hover:text-[#6b21d6] px-2.5 py-1.5"
              >
                Job Seekers
              </Link>
              <Link
                href="/login?role=employer"
                className="text-[12.5px] font-semibold text-[#6b21d6] hover:bg-[#f3eeff] px-3 py-1.5 rounded-lg transition"
              >
                Login
              </Link>
              <Link
                href="/employer/post-job"
                className="text-[12.5px] font-semibold bg-[#6b21d6] hover:bg-[#581c87] text-white px-3.5 py-1.5 rounded-lg transition"
              >
                Post a Job
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-[12.5px] font-semibold text-[#4b4760] hover:text-[#6b21d6] px-3 py-1.5"
              >
                Login
              </Link>
              <Link
                href="/login?mode=signup"
                className="text-[12.5px] font-semibold bg-[#6b21d6] hover:bg-[#581c87] text-white px-3.5 py-1.5 rounded-lg transition"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
