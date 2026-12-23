'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Phone, Lock, User, Building2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useStore } from '@/lib/store';

function LoginContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { login, sendEmailOtp, verifyEmailOtp, apiConnected } = useStore();

  const initialRole =
    params.get('role') === 'admin'
      ? 'admin'
      : params.get('role') === 'employer'
        ? 'employer'
        : 'candidate';

  const [role, setRole] = useState<'candidate' | 'employer' | 'admin'>(initialRole);
  const [mode, setMode] = useState<'login' | 'signup'>(
    params.get('mode') === 'signup' && initialRole !== 'admin' ? 'signup' : 'login',
  );
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [useOtpLogin, setUseOtpLogin] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [infoMsg, setInfoMsg] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const switchRole = (next: 'candidate' | 'employer' | 'admin') => {
    setRole(next);
    setError('');
    setOtpSent(false);
    setInfoMsg('');
    if (next === 'admin') {
      setMode('login');
      setUseOtpLogin(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setLoading(true);

    // 1. Login with Password
    if (mode === 'login' && !useOtpLogin) {
      const res = await login(email.trim(), password);
      setLoading(false);
      if (!res.ok) {
        setError(res.error || 'Invalid email or password');
        return;
      }
      if (res.role === 'ADMIN') router.push('/admin');
      else if (res.role === 'EMPLOYER') router.push('/employer/dashboard');
      else router.push('/candidate/dashboard');
      return;
    }

    // 2. Email OTP Flow (both Login with OTP & Sign Up with Email OTP verification)
    const purpose = mode === 'signup' ? 'signup' : 'login';
    if (!otpSent) {
      const res = await sendEmailOtp(email.trim(), purpose);
      setLoading(false);
      if (!res.ok) {
        setError(res.error || 'Could not send OTP email');
        return;
      }
      setOtpSent(true);
      setInfoMsg(res.message || `6-digit OTP sent to ${email.trim()}`);
      return;
    }

    const res = await verifyEmailOtp({
      email: email.trim(),
      otp: otp.trim(),
      purpose,
      name: mode === 'signup' ? name.trim() : undefined,
      phone: mode === 'signup' ? phone.trim() || undefined : undefined,
      password: mode === 'signup' ? password : undefined,
      role: role === 'employer' ? 'EMPLOYER' : 'CANDIDATE',
      companyName: mode === 'signup' && role === 'employer' ? name.trim() : undefined,
    });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Invalid OTP');
      return;
    }
    if (res.role === 'ADMIN') router.push('/admin');
    else if (res.role === 'EMPLOYER') router.push('/employer/dashboard');
    else router.push('/candidate/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#f5f3fb] flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl border border-[#eae6f4] shadow-lg overflow-hidden grid md:grid-cols-12">
        {/* Left Royal Purple Panel */}
        <div className="md:col-span-5 bg-gradient-to-br from-[#5b1bc4] to-[#3b1278] p-8 text-white flex flex-col justify-between">
          <div>
            <Link href="/" className="inline-block bg-white px-3 py-1.5 rounded-xl">
              <img src="/images/logo.png" alt="Jobscrafter" className="h-6 w-auto" />
            </Link>
            <h2 className="mt-8 text-2xl font-extrabold leading-snug">
              {role === 'admin' ? (
                <>
                  Manage Users
                  <br />
                  Moderate Jobs
                  <br />
                  <span className="text-[#facc15]">Control Platform</span>
                </>
              ) : role === 'employer' ? (
                <>
                  Post Jobs
                  <br />
                  Find Candidates
                  <br />
                  <span className="text-[#facc15]">Hire Faster</span>
                </>
              ) : (
                <>
                  Find Jobs
                  <br />
                  Build Resume
                  <br />
                  <span className="text-[#facc15]">Grow Your Career</span>
                </>
              )}
            </h2>
            <p className="mt-3 text-[12.5px] text-white/80">
              Real PostgreSQL-backed authentication with JWT sessions for Candidate, Employer &
              Admin portals.
            </p>
          </div>

          <div className="mt-6 flex justify-center">
            <svg viewBox="0 0 260 165" className="w-full max-w-[230px] h-auto" fill="none">
              <ellipse cx="130" cy="146" rx="108" ry="12" fill="#2e1065" fillOpacity="0.45" />
              <circle cx="132" cy="84" r="64" fill="#ffffff" fillOpacity="0.12" />
              <rect x="34" y="128" width="192" height="10" rx="5" fill="#ddd6fe" />
              <path
                d="M126 88C126 74 137 64 152 64H162C176 64 188 76 188 92V128H126V88Z"
                fill="#4c1d95"
              />
              <circle cx="156" cy="46" r="14" fill="#fde68a" />
              <path
                d="M142 44C144 33 156 29 166 35C170 38 171 44 169 48C163 42 150 41 142 44Z"
                fill="#1e1b4b"
              />
              <path d="M140 86L108 112L116 122L152 100" fill="#fde68a" />
              <path d="M72 90H122L128 128H78L72 90Z" fill="#ffffff" />
              <rect x="64" y="124" width="76" height="5" rx="2.5" fill="#c4b5fd" />
              <circle cx="100" cy="109" r="4" fill="#7c3aed" />
              <rect x="44" y="42" width="54" height="30" rx="7" fill="#ffffff" fillOpacity="0.95" />
              <rect x="52" y="51" width="24" height="4" rx="2" fill="#7c3aed" />
              <rect x="52" y="59" width="34" height="3.5" rx="1.75" fill="#cbd5e1" />
              <circle cx="88" cy="53" r="5" fill="#16a34a" />
            </svg>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-7 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h1 className="text-xl font-extrabold text-[#161326]">
                {mode === 'login' ? 'Welcome Back' : 'Create Account'}
              </h1>
              <p className="text-[12.5px] text-[#6e6b80]">
                {mode === 'login' ? 'Sign in with your real account' : 'Register a new account'}
              </p>
            </div>
            <div className="flex bg-[#f3eeff] p-1 rounded-lg text-[11px] font-semibold">
              {(['candidate', 'employer', 'admin'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => switchRole(r)}
                  className={`px-2.5 py-1 rounded-md capitalize cursor-pointer ${
                    role === r ? 'bg-[#6b21d6] text-white' : 'text-[#4c1d95]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {!apiConnected && (
            <div className="mb-3.5 px-3 py-2 rounded-lg bg-[#fef3c7] text-[#92400e] text-[11.5px] font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                PostgreSQL database is disconnected — update <code>backend/.env</code> password
                for real login/register.
              </span>
            </div>
          )}

          {role !== 'admin' && (
            <div className="grid grid-cols-2 bg-[#f7f5fc] p-1 rounded-xl border border-[#eae6f4] mb-5 text-[13px] font-semibold">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`py-2 rounded-lg cursor-pointer transition ${
                  mode === 'login' ? 'bg-[#6b21d6] text-white' : 'text-[#6e6b80]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`py-2 rounded-lg cursor-pointer transition ${
                  mode === 'signup' ? 'bg-[#6b21d6] text-white' : 'text-[#6e6b80]'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          {error && (
            <div className="mb-3.5 px-3 py-2 rounded-lg bg-[#fee2e2] text-[#dc2626] text-[12px] font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-3.5 px-3 py-2 rounded-lg bg-[#dcfce7] text-[#16a34a] text-[12px] font-semibold">
              ✓ {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <>
                <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-[#eae6f4] focus-within:border-[#6b21d6]">
                  {role === 'employer' ? (
                    <Building2 className="w-4 h-4 text-[#6e6b80]" />
                  ) : (
                    <User className="w-4 h-4 text-[#6e6b80]" />
                  )}
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={role === 'employer' ? 'Company Name' : 'Full Name'}
                    className="w-full text-[13px] outline-none"
                  />
                </div>
                <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-[#eae6f4] focus-within:border-[#6b21d6]">
                  <Phone className="w-4 h-4 text-[#6e6b80]" />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Mobile Number (optional)"
                    className="w-full text-[13px] outline-none"
                  />
                </div>
              </>
            )}

            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-[#eae6f4] focus-within:border-[#6b21d6]">
              <Phone className="w-4 h-4 text-[#6e6b80]" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full text-[13px] outline-none"
              />
            </div>

            {(mode === 'signup' || !useOtpLogin) && (
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-[#eae6f4] focus-within:border-[#6b21d6]">
                <Lock className="w-4 h-4 text-[#6e6b80]" />
                <input
                  required
                  minLength={6}
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 6 characters)"
                  className="w-full text-[13px] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="text-[#6e6b80] cursor-pointer"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            )}

            {otpSent && (
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border-2 border-[#6b21d6] bg-[#faf8ff]">
                <Lock className="w-4 h-4 text-[#6b21d6]" />
                <input
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit Email OTP"
                  className="w-full text-[13px] font-bold tracking-widest outline-none bg-transparent"
                />
              </div>
            )}

            {mode === 'login' && role !== 'admin' && (
              <div className="flex items-center justify-between text-[12px]">
                <button
                  type="button"
                  onClick={() => {
                    setUseOtpLogin((v) => !v);
                    setOtpSent(false);
                    setError('');
                    setInfoMsg('');
                  }}
                  className="font-semibold text-[#6b21d6] hover:underline cursor-pointer"
                >
                  {useOtpLogin ? 'Login with Password instead' : 'Login with Email OTP'}
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#6b21d6] hover:bg-[#4c1d95] disabled:opacity-60 text-white text-[13.5px] font-semibold transition cursor-pointer"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login' && !useOtpLogin
                  ? 'Login'
                  : otpSent
                    ? mode === 'signup'
                      ? 'Verify OTP & Create Account'
                      : 'Verify OTP & Login'
                    : 'Send Email OTP'}
            </button>
          </form>

          {mode === 'login' && (
            <div className="mt-5 p-3 rounded-xl bg-[#f7f5fc] border border-[#eae6f4] text-[11.5px] text-[#6e6b80] space-y-1">
              <p className="font-bold text-[#161326]">Seeded Test Accounts (after DB seed):</p>
              <p>Candidate: <code>deepak@yopmail.com</code> / <code>password123</code></p>
              <p>Employer: <code>hr@dleaftech.com</code> / <code>password123</code></p>
              <p>Admin: <code>admin@jobscrafter.com</code> / <code>admin123</code></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}
