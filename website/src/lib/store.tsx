'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from './api';
import { realtimeWs } from './ws';

export interface JobItem {
  id: string;
  title: string;
  company: string;
  logoText: string;
  logoBg: string;
  logoFg?: string;
  salary: string;
  city: string;
  location: string;
  jobType: string;
  experience: string;
  category: string;
  posted: string;
  vacancies: number;
  applicationsCount: number;
  status: 'Active' | 'Expired' | 'Draft';
  description: string[];
  requirements: string[];
}

export interface ApplicationItem {
  id: string;
  job: JobItem;
  appliedOn: string;
  status: 'Under Review' | 'Shortlisted' | 'Interview' | 'Rejected';
}

export interface CandidateItem {
  id: string;
  name: string;
  initials: string;
  role: string;
  location: string;
  experience: string;
  expectedSalary: string;
  email: string;
  phone: string;
  timeAgo: string;
  about: string;
  skills: string[];
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'CANDIDATE' | 'EMPLOYER' | 'ADMIN';
}

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'CANDIDATE' | 'EMPLOYER' | 'ADMIN';
  location: string;
  companyName?: string;
  isVerified: boolean;
  isSuspended: boolean;
  joined: string;
}

export interface SupportTicketItem {
  id: string;
  subject: string;
  message: string;
  userEmail: string;
  category: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
}

export interface ChatMessageItem {
  id: string;
  peerId: string;
  peerName: string;
  peerRole: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  type: 'alert' | 'interview' | 'status';
  isRead: boolean;
}

export interface InterviewInfo {
  candidateId: string;
  date: string;
  mode: string;
  note: string;
}

export interface PlatformSettings {
  siteName: string;
  supportEmail: string;
  autoApproveJobs: boolean;
  maintenanceMode: boolean;
  jobExpiryDays: number;
}

const initialJobs: JobItem[] = [
  {
    id: 'j1',
    title: 'Delivery Executive',
    company: 'Zomato',
    logoText: 'zomato',
    logoBg: '#E23744',
    salary: '₹12,000 – ₹22,000 / month',
    city: 'Patna',
    location: 'Patna, Bihar',
    jobType: 'Full-time',
    experience: 'Fresher',
    category: 'Delivery',
    posted: 'Today',
    vacancies: 25,
    applicationsCount: 45,
    status: 'Active',
    description: [
      'Deliver food orders to customers on time.',
      'Ensure safe and hygienic delivery.',
      'Maintain good customer service.',
    ],
    requirements: [
      '10th / 12th Pass or above.',
      'Own two-wheeler and valid driving license.',
    ],
  },
  {
    id: 'j2',
    title: 'Field Sales Executive',
    company: 'Swiggy',
    logoText: 'S',
    logoBg: '#FC8019',
    salary: '₹13,000 – ₹21,000 / month',
    city: 'Patna',
    location: 'Patna, Bihar',
    jobType: 'Full-time',
    experience: '1-3 Years',
    category: 'Sales',
    posted: '1 day ago',
    vacancies: 12,
    applicationsCount: 28,
    status: 'Active',
    description: [
      'Onboard new restaurant partners in assigned zone.',
      'Achieve weekly and monthly sales targets.',
      'Build strong relationships with local merchants.',
    ],
    requirements: [
      '12th Pass or Graduate.',
      'Good communication skills & Android smartphone.',
    ],
  },
  {
    id: 'j3',
    title: 'Retail Sales Associate',
    company: 'Reliance Retail',
    logoText: 'Reliance',
    logoBg: '#0B3D91',
    salary: '₹14,000 – ₹20,000 / month',
    city: 'Patna',
    location: 'Patna, Bihar',
    jobType: 'Full-time',
    experience: 'Fresher',
    category: 'Sales',
    posted: '2 days ago',
    vacancies: 8,
    applicationsCount: 31,
    status: 'Active',
    description: [
      'Assist walk-in customers with product selection.',
      'Maintain store displays and stock.',
      'Handle billing and customer queries.',
    ],
    requirements: ['12th Pass / Graduate.', 'Basic computer knowledge.'],
  },
  {
    id: 'j4',
    title: 'Warehouse Associate',
    company: 'Amazon',
    logoText: 'a',
    logoBg: '#111827',
    salary: '₹16,000 – ₹28,000 / month',
    city: 'Patna',
    location: 'Patna, Bihar',
    jobType: 'Full-time',
    experience: 'Fresher',
    category: 'Delivery',
    posted: '3 days ago',
    vacancies: 30,
    applicationsCount: 17,
    status: 'Expired',
    description: [
      'Pick, pack and sort customer shipments.',
      'Scan barcodes and maintain inventory accuracy.',
    ],
    requirements: ['10th / 12th Pass.', 'Willing to work in shifts.'],
  },
  {
    id: 'j5',
    title: 'Telecaller Executive',
    company: 'Airtel',
    logoText: 'airtel',
    logoBg: '#E40000',
    salary: '₹10,000 – ₹16,000 / month',
    city: 'Gaya',
    location: 'Gaya, Bihar',
    jobType: 'Part-time',
    experience: 'Fresher',
    category: 'Telecaller',
    posted: '4 days ago',
    vacancies: 15,
    applicationsCount: 22,
    status: 'Active',
    description: [
      'Make outbound calls to potential customers.',
      'Explain plans clearly and update CRM records.',
    ],
    requirements: ['12th Pass or above.', 'Fluent in Hindi & basic English.'],
  },
  {
    id: 'j6',
    title: 'Accountant',
    company: 'Dleaftech Pvt. Ltd.',
    logoText: 'DJ',
    logoBg: '#2563EB',
    salary: '₹18,000 – ₹28,000 / month',
    city: 'Patna',
    location: 'Patna, Bihar',
    jobType: 'Full-time',
    experience: '1-3 Years',
    category: 'Accountant',
    posted: 'Draft',
    vacancies: 2,
    applicationsCount: 0,
    status: 'Draft',
    description: [
      'Manage accounts, ledgers and GST filings.',
      'Prepare monthly financial reports.',
    ],
    requirements: ['B.Com with Tally & MS Excel knowledge.'],
  },
];

const initialCandidates: CandidateItem[] = [
  {
    id: 'c1',
    name: 'Amit Kumar',
    initials: 'AK',
    role: 'Delivery Executive',
    location: 'Patna, Bihar',
    experience: '1 Year Exp.',
    expectedSalary: '₹18,000/month',
    email: 'amit.kumar@gmail.com',
    phone: '+91 9876500011',
    timeAgo: '2 mins ago',
    about:
      'Experienced delivery executive with good knowledge of local routes and customer handling.',
    skills: ['Two-wheeler Driving', 'Route Knowledge', 'Customer Service'],
  },
  {
    id: 'c2',
    name: 'Rohit Singh',
    initials: 'RS',
    role: 'Field Sales Executive',
    location: 'Patna, Bihar',
    experience: 'Fresher',
    expectedSalary: '₹15,000/month',
    email: 'rohit.singh@gmail.com',
    phone: '+91 9876500022',
    timeAgo: '10 mins ago',
    about: 'Energetic graduate looking to start a career in field sales.',
    skills: ['Communication', 'Negotiation', 'MS Office'],
  },
  {
    id: 'c3',
    name: 'Saurabh Kumar',
    initials: 'SK',
    role: 'Delivery Executive',
    location: 'Patna, Bihar',
    experience: '2 Years Exp.',
    expectedSalary: '₹20,000/month',
    email: 'saurabh.k@gmail.com',
    phone: '+91 9876500033',
    timeAgo: '1 hr ago',
    about: 'Reliable and punctual delivery partner with 2 years experience.',
    skills: ['Navigation', 'Time Management', 'Cash Handling'],
  },
];

function mapApiJob(d: Record<string, unknown>): JobItem {
  return {
    id: String(d.id),
    title: String(d.title || ''),
    company: String(d.company || 'Jobscrafter Partner'),
    logoText: String(d.logoText || 'JC'),
    logoBg: String(d.logoBg || '#6B21D6'),
    salary: String(d.salary || '₹12,000 – ₹22,000 / month'),
    city: String(d.city || 'Patna'),
    location: String(d.location || 'Patna, Bihar'),
    jobType: String(d.jobType || 'Full-time'),
    experience: String(d.experience || 'Fresher'),
    category: String(d.category || 'General'),
    posted: 'Recently',
    vacancies: Number(d.vacancies || 10),
    applicationsCount: Number(
      (d._count as Record<string, number> | undefined)?.applications || 0,
    ),
    status: (d.status as 'Active' | 'Expired' | 'Draft') || 'Active',
    description: Array.isArray(d.description) ? (d.description as string[]) : [],
    requirements: Array.isArray(d.requirements) ? (d.requirements as string[]) : [],
  };
}

interface StoreContextType {
  user: AuthUser | null;
  authLoaded: boolean;
  apiConnected: boolean;
  wsConnected: boolean;
  peerTyping: boolean;
  jobs: JobItem[];
  applications: ApplicationItem[];
  savedJobIds: string[];
  candidates: CandidateItem[];
  shortlistedIds: string[];
  profile: {
    name: string;
    role: string;
    email: string;
    phone: string;
    location: string;
    summary: string;
    education: string;
    experience: string;
    skills: string[];
  };
  company: {
    name: string;
    industry: string;
    website: string;
    location: string;
    about: string;
    plan: string;
  };
  login: (
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; role?: AuthUser['role']; error?: string }>;
  sendEmailOtp: (
    email: string,
    purpose: 'login' | 'signup',
  ) => Promise<{ ok: boolean; message?: string; error?: string }>;
  verifyEmailOtp: (payload: {
    email: string;
    otp: string;
    purpose: 'login' | 'signup';
    name?: string;
    phone?: string;
    password?: string;
    role?: 'CANDIDATE' | 'EMPLOYER';
    companyName?: string;
  }) => Promise<{ ok: boolean; role?: AuthUser['role']; error?: string }>;
  register: (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role: 'CANDIDATE' | 'EMPLOYER' | 'ADMIN';
    companyName?: string;
  }) => Promise<{ ok: boolean; role?: AuthUser['role']; error?: string }>;
  logout: () => void;
  applyToJob: (job: JobItem) => Promise<void>;
  toggleSaveJob: (jobId: string) => Promise<void>;
  toggleShortlist: (candidateId: string) => Promise<void>;
  postJob: (job: Omit<JobItem, 'id' | 'posted' | 'applicationsCount'>) => Promise<void>;
  deleteJob: (jobId: string) => Promise<void>;
  updateProfile: (patch: Partial<StoreContextType['profile']>) => Promise<void>;
  updateCompany: (patch: Partial<StoreContextType['company']>) => Promise<void>;
  // Admin, Chat, Notifications & Interviews
  adminUsers: AdminUserItem[];
  tickets: SupportTicketItem[];
  messages: ChatMessageItem[];
  notifications: NotificationItem[];
  interviews: Record<string, InterviewInfo>;
  platformSettings: PlatformSettings;
  toggleVerifyUser: (id: string) => void;
  toggleSuspendUser: (id: string) => void;
  deleteAdminUser: (id: string) => void;
  moderateJob: (jobId: string, status: 'Active' | 'Expired' | 'Draft') => void;
  resolveTicket: (ticketId: string, status: SupportTicketItem['status']) => void;
  createTicket: (subject: string, message: string, category: string) => void;
  savePlatformSettings: (patch: Partial<PlatformSettings>) => void;
  sendChatMessage: (peerId: string, peerName: string, peerRole: string, text: string) => void;
  sendTypingIndicator: (peerId: string, isTyping: boolean) => void;
  autoShortlistByScore: (minScore: number, scoresById: Record<string, number>) => number;
  markAllNotificationsRead: () => void;
  scheduleInterview: (candidateId: string, candidateName: string, info: Omit<InterviewInfo, 'candidateId'>) => void;
}

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [peerTyping, setPeerTyping] = useState(false);
  const [jobs, setJobs] = useState<JobItem[]>(initialJobs);
  const [applications, setApplications] = useState<ApplicationItem[]>([
    {
      id: 'app-hist-1',
      job: { ...initialJobs[0], id: 'hist-1' },
      appliedOn: '12 Dec 2026',
      status: 'Under Review',
    },
    {
      id: 'app-hist-2',
      job: { ...initialJobs[1], id: 'hist-2' },
      appliedOn: '10 Dec 2026',
      status: 'Shortlisted',
    },
    {
      id: 'app-hist-3',
      job: { ...initialJobs[2], id: 'hist-3' },
      appliedOn: '07 Dec 2026',
      status: 'Interview',
    },
    {
      id: 'app-hist-4',
      job: { ...initialJobs[4], id: 'hist-4' },
      appliedOn: '02 Dec 2026',
      status: 'Rejected',
    },
  ]);
  const [savedJobIds, setSavedJobIds] = useState<string[]>(['j2', 'j3']);
  const [candidates, setCandidates] = useState<CandidateItem[]>(initialCandidates);
  const [shortlistedIds, setShortlistedIds] = useState<string[]>(['c1']);
  const [profile, setProfile] = useState({
    name: 'Deepak Yadav',
    role: 'Job Seeker',
    email: 'deepak@yopmail.com',
    phone: '+91 9876543210',
    location: 'Patna, Bihar',
    summary:
      'Dedicated and detail-oriented professional with hands-on experience in customer operations and software tools.',
    education: 'B.Com — Patna University (2024)',
    experience: 'Retail Sales Intern at Reliance Retail (6 months)',
    skills: ['Communication', 'Customer Handling', 'MS Excel', 'Two-wheeler Driving'],
  });
  const [company, setCompany] = useState({
    name: 'Dleaftech Pvt. Ltd.',
    industry: 'IT Services & Software',
    website: 'www.dleaftech.com',
    location: 'Patna, Bihar',
    about:
      'We are a technology company providing modern software, mobile apps, and digital hiring solutions.',
    plan: 'Professional',
  });

  const [adminUsers, setAdminUsers] = useState<AdminUserItem[]>([
    {
      id: 'u1',
      name: 'Deepak Yadav',
      email: 'deepak@yopmail.com',
      phone: '+91 9876543210',
      role: 'CANDIDATE',
      location: 'Patna, Bihar',
      isVerified: true,
      isSuspended: false,
      joined: '10 Dec 2026',
    },
    {
      id: 'u2',
      name: 'Dleaftech HR',
      email: 'hr@dleaftech.com',
      phone: '+91 9876500100',
      role: 'EMPLOYER',
      companyName: 'Dleaftech Pvt. Ltd.',
      location: 'Patna, Bihar',
      isVerified: true,
      isSuspended: false,
      joined: '08 Dec 2026',
    },
    {
      id: 'u3',
      name: 'Amit Kumar',
      email: 'amit.kumar@gmail.com',
      phone: '+91 9876500011',
      role: 'CANDIDATE',
      location: 'Patna, Bihar',
      isVerified: true,
      isSuspended: false,
      joined: '12 Dec 2026',
    },
    {
      id: 'u4',
      name: 'QuickHire Logistics',
      email: 'jobs@quickhire.in',
      phone: '+91 9876500999',
      role: 'EMPLOYER',
      companyName: 'QuickHire Logistics',
      location: 'Gaya, Bihar',
      isVerified: false,
      isSuspended: false,
      joined: '17 Dec 2026',
    },
  ]);

  const [tickets, setTickets] = useState<SupportTicketItem[]>([
    {
      id: 't1',
      subject: 'Employer KYC Verification Request',
      message: 'Please verify our GST certificate for QuickHire Logistics so we can post jobs.',
      userEmail: 'jobs@quickhire.in',
      category: 'Verification',
      status: 'Open',
      createdAt: '18 Dec 2026',
    },
    {
      id: 't2',
      subject: 'Invoice needed for Professional Plan',
      message: 'We upgraded to the ₹1,999/month plan and need a GST invoice PDF.',
      userEmail: 'hr@dleaftech.com',
      category: 'Billing',
      status: 'In Progress',
      createdAt: '16 Dec 2026',
    },
    {
      id: 't3',
      subject: 'Duplicate listing reported',
      message: 'Delivery Executive listing was accidentally posted twice.',
      userEmail: 'deepak@yopmail.com',
      category: 'Job Report',
      status: 'Resolved',
      createdAt: '14 Dec 2026',
    },
  ]);

  const [messages, setMessages] = useState<ChatMessageItem[]>([
    {
      id: 'm1',
      peerId: 'c1',
      peerName: 'Dleaftech Pvt. Ltd. (HR)',
      peerRole: 'Recruiter',
      sender: 'them',
      text: 'Hi Deepak! We reviewed your profile for Delivery Executive and would love to connect.',
      time: '10:30 AM',
    },
    {
      id: 'm2',
      peerId: 'c1',
      peerName: 'Dleaftech Pvt. Ltd. (HR)',
      peerRole: 'Recruiter',
      sender: 'me',
      text: 'Thank you! I am available for an interview tomorrow morning.',
      time: '10:34 AM',
    },
  ]);

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'n1',
      title: 'Application Shortlisted — Swiggy',
      body: 'Congratulations! Your application for Field Sales Executive has been shortlisted.',
      time: '10 mins ago',
      type: 'status',
      isRead: false,
    },
    {
      id: 'n2',
      title: 'New Matching Job in Patna',
      body: 'Zomato is hiring Delivery Executives (₹12,000 – ₹22,000 / month).',
      time: '2 hrs ago',
      type: 'alert',
      isRead: false,
    },
    {
      id: 'n3',
      title: 'Profile 80% Complete',
      body: 'Add your latest resume to get 3x more recruiter calls.',
      time: 'Yesterday',
      type: 'alert',
      isRead: true,
    },
  ]);

  const [interviews, setInterviews] = useState<Record<string, InterviewInfo>>({});
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>({
    siteName: 'Jobscrafter',
    supportEmail: 'support@jobscrafter.com',
    autoApproveJobs: false,
    maintenanceMode: false,
    jobExpiryDays: 30,
  });

  const hydrateUserData = async (u: Record<string, unknown>) => {
    setUser({
      id: String(u.id),
      name: String(u.name || ''),
      email: String(u.email || ''),
      role: (u.role as 'CANDIDATE' | 'EMPLOYER') || 'CANDIDATE',
    });
    if (u.role === 'EMPLOYER') {
      setCompany((prev) => ({
        name: String(u.companyName || prev.name),
        industry: String(u.companyIndustry || prev.industry),
        website: String(u.companyWebsite || prev.website),
        location: String(u.location || prev.location),
        about: String(u.companyAbout || prev.about),
        plan: String(u.hiringPlan || prev.plan),
      }));
    } else {
      setProfile((prev) => ({
        name: String(u.name || prev.name),
        role: String(u.roleTitle || prev.role),
        email: String(u.email || prev.email),
        phone: String(u.phone || prev.phone),
        location: String(u.location || prev.location),
        summary: String(u.summary || prev.summary),
        education: String(u.education || prev.education),
        experience: String(u.experience || prev.experience),
        skills:
          Array.isArray(u.skills) && u.skills.length > 0
            ? (u.skills as string[])
            : prev.skills,
      }));
    }

    // Fetch live applications & saved jobs
    try {
      const [appsData, savedData] = await Promise.all([
        api.getApplications().catch(() => null),
        api.getSavedJobs().catch(() => null),
      ]);
      if (Array.isArray(appsData) && appsData.length > 0) {
        setApplications(
          appsData.map((a) => ({
            id: String(a.id),
            job: mapApiJob((a.job as Record<string, unknown>) || {}),
            appliedOn: new Date(String(a.createdAt || Date.now())).toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
            status: (a.status as ApplicationItem['status']) || 'Under Review',
          })),
        );
      }
      if (Array.isArray(savedData)) {
        setSavedJobIds(savedData.map((s) => String(s.jobId)));
      }
    } catch {
      // ignore
    }
  };

  // Boot: check backend health, load live jobs & candidates, restore session
  useEffect(() => {
    api
      .health()
      .then((h) => {
        if (h.database === 'connected') setApiConnected(true);
      })
      .catch(() => setApiConnected(false));

    api
      .getJobs()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setJobs(data.map(mapApiJob));
        }
      })
      .catch(() => {});

    api
      .getCandidates()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCandidates(
            data.map((c) => {
              const nm = String(c.name || 'Candidate');
              const initials = nm
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();
              return {
                id: String(c.id),
                name: nm,
                initials,
                role: String(c.roleTitle || 'Job Seeker'),
                location: String(c.location || 'Patna, Bihar'),
                experience: String(c.experience || 'Fresher'),
                expectedSalary: String(c.expectedSalary || '₹18,000/month'),
                email: String(c.email || ''),
                phone: String(c.phone || ''),
                timeAgo: 'Recently',
                about: String(c.summary || 'Verified candidate on Jobscrafter.'),
                skills: Array.isArray(c.skills) ? (c.skills as string[]) : [],
              };
            }),
          );
        }
      })
      .catch(() => {});

    if (getToken()) {
      api
        .me()
        .then(hydrateUserData)
        .catch(() => setToken(null))
        .finally(() => setAuthLoaded(true));
    } else {
      setAuthLoaded(true);
    }
  }, []);

  // Connect WebSocket when user is logged in
  useEffect(() => {
    if (!user?.id) {
      realtimeWs.disconnect();
      return;
    }
    realtimeWs.connect(user.id);
    const unsub = realtimeWs.subscribe((type, payload) => {
      if (type === 'ws:status') {
        setWsConnected(Boolean(payload.connected));
      } else if (type === 'chat:typing') {
        setPeerTyping(Boolean(payload.isTyping));
      } else if (type === 'chat:new') {
        const senderId = String(payload.senderId || '');
        const text = String(payload.content || '');
        const id = String(payload.id || `ws-${Date.now()}`);
        if (!text) return;
        setMessages((prev) => {
          if (prev.some((m) => m.id === id)) return prev;
          return [
            ...prev,
            {
              id,
              peerId: senderId === user.id ? String(payload.receiverId || '') : senderId,
              peerName:
                String(
                  (payload.sender as Record<string, unknown> | undefined)?.name || 'User',
                ),
              peerRole: 'Live Chat',
              sender: senderId === user.id ? 'me' : 'them',
              text,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ];
        });
      } else if (type === 'notification:new') {
        setNotifications((prev) => [
          {
            id: String(payload.id || `n-${Date.now()}`),
            title: String(payload.title || 'New Update'),
            body: String(payload.body || ''),
            time: 'Just now',
            type: (payload.type as NotificationItem['type']) || 'status',
            isRead: false,
          },
          ...prev,
        ]);
      }
    });
    return () => {
      unsub();
    };
  }, [user?.id]);

  // 100% REAL API Login — NO fake demo bypass!
  const login: StoreContextType['login'] = async (email, password) => {
    try {
      const res = await api.login(email, password);
      setToken(res.token);
      await hydrateUserData(res.user);
      setApiConnected(true);
      const userRole = (res.user.role as AuthUser['role']) || 'CANDIDATE';
      // Load admin data if logged in as ADMIN
      if (userRole === 'ADMIN') {
        const [uList, tList, sData] = await Promise.all([
          api.adminUsers().catch(() => null),
          api.adminTickets().catch(() => null),
          api.adminGetSettings().catch(() => null),
        ]);
        if (Array.isArray(uList)) {
          setAdminUsers(
            uList.map((u) => ({
              id: String(u.id),
              name: String(u.name || ''),
              email: String(u.email || ''),
              phone: String(u.phone || ''),
              role: (u.role as AdminUserItem['role']) || 'CANDIDATE',
              location: String(u.location || 'Patna, Bihar'),
              companyName: u.companyName ? String(u.companyName) : undefined,
              isVerified: Boolean(u.isVerified),
              isSuspended: Boolean(u.isSuspended),
              joined: new Date(String(u.createdAt || Date.now())).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }),
            })),
          );
        }
        if (Array.isArray(tList)) {
          setTickets(
            tList.map((t) => ({
              id: String(t.id),
              subject: String(t.subject),
              message: String(t.message),
              userEmail: String(t.userEmail),
              category: String(t.category || 'General'),
              status: (t.status as SupportTicketItem['status']) || 'Open',
              createdAt: new Date(String(t.createdAt || Date.now())).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }),
            })),
          );
        }
        if (sData) {
          setPlatformSettings({
            siteName: String(sData.siteName || 'Jobscrafter'),
            supportEmail: String(sData.supportEmail || 'support@jobscrafter.com'),
            autoApproveJobs: Boolean(sData.autoApproveJobs),
            maintenanceMode: Boolean(sData.maintenanceMode),
            jobExpiryDays: Number(sData.jobExpiryDays || 30),
          });
        }
      }
      return { ok: true, role: userRole };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      return { ok: false, error: msg };
    }
  };

  // Email OTP Send & Verify (ZeptoMail)
  const sendEmailOtp: StoreContextType['sendEmailOtp'] = async (email, purpose) => {
    try {
      const res = await api.sendEmailOtp(email, purpose);
      return { ok: true, message: res.message };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Failed to send OTP' };
    }
  };

  const verifyEmailOtp: StoreContextType['verifyEmailOtp'] = async (payload) => {
    try {
      const res = await api.verifyEmailOtp(payload);
      setToken(res.token);
      await hydrateUserData(res.user);
      setApiConnected(true);
      return { ok: true, role: (res.user.role as AuthUser['role']) || 'CANDIDATE' };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Invalid OTP' };
    }
  };

  // 100% REAL API Register — creates real row in PostgreSQL!
  const register: StoreContextType['register'] = async (payload) => {
    try {
      const res = await api.register({
        ...payload,
        role: payload.role === 'EMPLOYER' ? 'EMPLOYER' : 'CANDIDATE',
      });
      setToken(res.token);
      await hydrateUserData(res.user);
      setApiConnected(true);
      return { ok: true, role: (res.user.role as AuthUser['role']) || 'CANDIDATE' };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      return { ok: false, error: msg };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const applyToJob = async (job: JobItem) => {
    if (applications.some((a) => a.job.id === job.id)) return;
    if (getToken()) {
      api.applyJob(job.id).catch(() => {});
    }
    setApplications((prev) => [
      {
        id: `app-${Date.now()}`,
        job,
        appliedOn: '18 Dec 2026',
        status: 'Under Review',
      },
      ...prev,
    ]);
  };

  const toggleSaveJob = async (jobId: string) => {
    if (getToken()) {
      api.toggleSaveJob(jobId).catch(() => {});
    }
    setSavedJobIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId],
    );
  };

  const toggleShortlist = async (candidateId: string) => {
    const willShortlist = !shortlistedIds.includes(candidateId);
    setShortlistedIds((prev) =>
      willShortlist ? [...prev, candidateId] : prev.filter((id) => id !== candidateId),
    );
    if (getToken()) {
      api
        .updateApplicationStatus(candidateId, willShortlist ? 'Shortlisted' : 'Under Review')
        .catch(() => {});
    }
  };

  const postJob = async (job: Omit<JobItem, 'id' | 'posted' | 'applicationsCount'>) => {
    try {
      if (getToken()) {
        const created = await api.createJob(job as unknown as Record<string, unknown>);
        setJobs((prev) => [mapApiJob(created), ...prev]);
        return;
      }
    } catch {
      // fallback to local state
    }
    setJobs((prev) => [
      { ...job, id: `j-${Date.now()}`, posted: 'Just now', applicationsCount: 0 },
      ...prev,
    ]);
  };

  const deleteJob = async (jobId: string) => {
    if (getToken()) {
      api.deleteJob(jobId).catch(() => {});
    }
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
  };

  const updateProfile = async (patch: Partial<StoreContextType['profile']>) => {
    setProfile((p) => ({ ...p, ...patch }));
    if (getToken()) {
      api
        .updateProfile({
          name: patch.name,
          roleTitle: patch.role,
          phone: patch.phone,
          location: patch.location,
          summary: patch.summary,
          education: patch.education,
          experience: patch.experience,
          skills: patch.skills,
        })
        .catch(() => {});
    }
  };

  const updateCompany = async (patch: Partial<StoreContextType['company']>) => {
    setCompany((c) => ({ ...c, ...patch }));
    if (getToken()) {
      if (patch.plan) api.subscribePlan(patch.plan).catch(() => {});
      api
        .updateProfile({
          companyName: patch.name,
          companyIndustry: patch.industry,
          companyWebsite: patch.website,
          location: patch.location,
          companyAbout: patch.about,
          hiringPlan: patch.plan,
        })
        .catch(() => {});
    }
  };

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoaded,
        apiConnected,
        wsConnected,
        peerTyping,
        jobs,
        applications,
        savedJobIds,
        candidates,
        shortlistedIds,
        profile,
        company,
        login,
        sendEmailOtp,
        verifyEmailOtp,
        register,
        logout,
        applyToJob,
        toggleSaveJob,
        toggleShortlist,
        postJob,
        deleteJob,
        updateProfile,
        updateCompany,
        adminUsers,
        tickets,
        messages,
        notifications,
        interviews,
        platformSettings,
        toggleVerifyUser: (id) => {
          setAdminUsers((prev) =>
            prev.map((u) => (u.id === id ? { ...u, isVerified: !u.isVerified } : u)),
          );
          if (getToken()) api.adminUpdateUser(id, { isVerified: true }).catch(() => {});
        },
        toggleSuspendUser: (id) => {
          setAdminUsers((prev) =>
            prev.map((u) => (u.id === id ? { ...u, isSuspended: !u.isSuspended } : u)),
          );
          if (getToken()) api.adminUpdateUser(id, { isSuspended: true }).catch(() => {});
        },
        deleteAdminUser: (id) => {
          setAdminUsers((prev) => prev.filter((u) => u.id !== id));
          if (getToken()) api.adminDeleteUser(id).catch(() => {});
        },
        moderateJob: (jobId, status) => {
          setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status } : j)));
          if (getToken()) {
            api.adminModerateJob(jobId, { status, isApproved: status === 'Active' }).catch(() => {});
          }
        },
        resolveTicket: (ticketId, status) => {
          setTickets((prev) =>
            prev.map((t) => (t.id === ticketId ? { ...t, status } : t)),
          );
          if (getToken()) api.adminUpdateTicket(ticketId, status).catch(() => {});
        },
        createTicket: (subject, message, category) => {
          setTickets((prev) => [
            {
              id: `t-${Date.now()}`,
              subject,
              message,
              userEmail: profile.email,
              category,
              status: 'Open',
              createdAt: 'Just now',
            },
            ...prev,
          ]);
          api
            .createTicket({ subject, message, userEmail: profile.email, category })
            .catch(() => {});
        },
        savePlatformSettings: (patch) => {
          setPlatformSettings((s) => ({ ...s, ...patch }));
          if (getToken()) api.adminUpdateSettings(patch).catch(() => {});
        },
        sendChatMessage: (peerId, peerName, peerRole, text) => {
          const sentOverWs = realtimeWs.sendChat(peerId, text);
          if (!sentOverWs) {
            setMessages((prev) => [
              ...prev,
              {
                id: `m-${Date.now()}`,
                peerId,
                peerName,
                peerRole,
                sender: 'me',
                text,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
            ]);
            if (getToken()) api.sendMessage(peerId, text).catch(() => {});
          }
        },
        sendTypingIndicator: (peerId, isTyping) => {
          realtimeWs.sendTyping(peerId, isTyping);
        },
        autoShortlistByScore: (minScore, scoresById) => {
          const qualified = Object.entries(scoresById)
            .filter(([, score]) => score >= minScore)
            .map(([id]) => id);
          setShortlistedIds((prev) => Array.from(new Set([...prev, ...qualified])));
          if (getToken() && jobs.length > 0) {
            api.autoShortlistJob(jobs[0].id, minScore).catch(() => {});
          }
          return qualified.length;
        },
        markAllNotificationsRead: () => {
          setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
          if (getToken()) api.markNotificationsRead().catch(() => {});
        },
        scheduleInterview: (candidateId, candidateName, info) => {
          setInterviews((prev) => ({
            ...prev,
            [candidateId]: { candidateId, ...info },
          }));
          setNotifications((prev) => [
            {
              id: `n-${Date.now()}`,
              title: `Interview Scheduled with ${candidateName}`,
              body: `${info.mode} interview on ${info.date}${info.note ? ` — ${info.note}` : ''}`,
              time: 'Just now',
              type: 'interview',
              isRead: false,
            },
            ...prev,
          ]);
          if (getToken()) {
            api
              .scheduleInterview(candidateId, {
                interviewDate: info.date,
                interviewMode: info.mode,
                interviewNote: info.note,
              })
              .catch(() => {});
          }
        },
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
