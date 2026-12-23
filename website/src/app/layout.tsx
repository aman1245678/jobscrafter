import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/lib/store';

export const metadata: Metadata = {
  title: 'Jobscrafter — Find the Right Job & Hire Top Talent',
  description:
    'Jobscrafter connects job seekers with verified employers across India. Search jobs, build ATS-friendly resumes, and hire faster.',
  icons: { icon: '/favicon.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
