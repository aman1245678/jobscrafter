'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Bookmark,
  FileCheck2,
  Bell,
  User,
  LogOut,
  PlusSquare,
  Briefcase,
  Users,
  Building2,
  CreditCard,
  MessageSquare,
  ShieldCheck,
  Flag,
  Settings,
  Globe,
} from 'lucide-react';
import { useStore } from '@/lib/store';

export function DashboardShell({
  portal,
  children,
}: {
  portal: 'candidate' | 'employer' | 'admin';
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, authLoaded, logout, notifications, company, profile } = useStore();
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    if (!authLoaded) return;
    if (!user) {
      router.replace(`/login?role=${portal}`);
    }
  }, [authLoaded, user, portal, router]);

  if (!authLoaded || !user) {
    return (
      <div className="min-h-screen bg-[#f5f3fb] flex items-center justify-center text-[13px] font-semibold text-[#6e6b80]">
        Checking authentication...
      </div>
    );
  }

  const navItems =
    portal === 'admin'
      ? [
          { href: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard },
          { href: '/admin/users', label: 'Users & Verification', icon: Users },
          { href: '/admin/jobs', label: 'Job Moderation', icon: ShieldCheck },
          { href: '/admin/reports', label: 'Reports & Revenue', icon: Flag },
          { href: '/admin/settings', label: 'Platform Settings', icon: Settings },
        ]
      : portal === 'employer'
        ? [
            { href: '/employer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/employer/post-job', label: 'Post a Job', icon: PlusSquare },
            { href: '/employer/manage-jobs', label: 'Manage Jobs', icon: Briefcase },
            { href: '/employer/candidates', label: 'Candidates', icon: Users },
            { href: '/employer/messages', label: 'Messages', icon: MessageSquare },
            { href: '/employer/company-profile', label: 'Company Profile', icon: Building2 },
            { href: '/employer/pricing', label: 'Subscription', icon: CreditCard },
          ]
        : [
            { href: '/candidate/dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/candidate/applications', label: 'My Applications', icon: FileText },
            { href: '/candidate/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
            { href: '/resume-builder', label: 'My Resume', icon: FileCheck2 },
            { href: '/candidate/portfolio', label: 'My Portfolio', icon: Globe },
            { href: '/candidate/alerts', label: 'Job Alerts', icon: Bell },
            { href: '/candidate/messages', label: 'Messages', icon: MessageSquare },
            { href: '/candidate/profile', label: 'Profile', icon: User },
          ];

  return (
    <div className="min-h-screen bg-[#f5f3fb] flex flex-col">
      {/* Top White Bar */}
      <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#eae6f4] px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href={portal === 'employer' ? '/employer' : '/'} className="flex items-center">
            <img src="/images/logo.png" alt="Jobscrafter" className="h-6.5 w-auto" />
          </Link>
          <div className="hidden md:flex items-center gap-5 text-[12.5px] font-medium text-[#6e6b80]">
            <Link
              href="/candidate/dashboard"
              className={portal === 'candidate' ? 'text-[#6b21d6] font-bold' : 'hover:text-[#6b21d6]'}
            >
              Candidate
            </Link>
            <Link
              href="/employer/dashboard"
              className={portal === 'employer' ? 'text-[#6b21d6] font-bold' : 'hover:text-[#6b21d6]'}
            >
              Employer
            </Link>
            <Link
              href="/admin"
              className={portal === 'admin' ? 'text-[#6b21d6] font-bold' : 'hover:text-[#6b21d6]'}
            >
              Admin Panel
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={portal === 'candidate' ? '/candidate/alerts' : '/admin/reports'}
            className="relative w-8 h-8 rounded-full hover:bg-[#f3eeff] flex items-center justify-center text-[#4c1d95]"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#dc2626]" />
            )}
          </Link>
          <Link
            href={
              portal === 'admin'
                ? '/admin/settings'
                : portal === 'employer'
                  ? '/employer/company-profile'
                  : '/candidate/profile'
            }
            className="flex items-center gap-2"
          >
            <img
              src="/images/avatar_deepak.jpg"
              alt="Profile"
              className="w-8 h-8 rounded-full object-cover border border-[#eae6f4]"
            />
          </Link>
        </div>
      </header>

      {/* Flush Full-Height Dark Purple Sidebar + Content */}
      <div className="flex flex-1">
        <aside className="hidden md:flex flex-col w-56 shrink-0 bg-gradient-to-b from-[#3b1c84] to-[#2b1168] text-white py-5 px-3">
          <div className="px-3 pb-3 mb-2 border-b border-white/15">
            <p className="text-[10.5px] uppercase tracking-wider text-white/65 font-semibold">
              {portal === 'admin'
                ? 'Administration'
                : portal === 'employer'
                  ? 'Employer Portal'
                  : 'Candidate Portal'}
            </p>
            <p className="text-[13px] font-bold truncate mt-0.5">
              {portal === 'admin'
                ? user.name || 'Super Admin'
                : portal === 'employer'
                  ? company.name
                  : user.name || profile.name}
            </p>
          </div>

          <nav className="flex-1 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== '/admin' &&
                  item.href !== '/employer' &&
                  item.href !== '/' &&
                  pathname.startsWith(item.href + '/'));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] transition ${
                    active
                      ? 'bg-[#7c3aed] text-white font-semibold shadow-sm'
                      : 'text-white/80 hover:bg-white/10 hover:text-white font-medium'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="mt-4 w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-[13px] text-white/75 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </aside>

        <main className="flex-1 min-w-0 p-4 sm:p-6 max-w-5xl">{children}</main>
      </div>
    </div>
  );
}
