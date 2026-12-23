'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ArrowRight } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { useStore } from '@/lib/store';

export default function PostJobPage() {
  const router = useRouter();
  const { company, postJob } = useStore();
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState('Delivery Executive');
  const [category, setCategory] = useState('Delivery');
  const [location, setLocation] = useState('Patna, Bihar');
  const [jobType, setJobType] = useState('Full-time');
  const [salary, setSalary] = useState('₹12,000 – ₹22,000 / month');
  const [experience, setExperience] = useState('Fresher');
  const [vacancies, setVacancies] = useState('10');
  const [description, setDescription] = useState(
    'Deliver orders on time and maintain excellent customer service.',
  );

  const steps = ['Job Details', 'Requirements', 'Preview'];

  const publish = (status: 'Active' | 'Draft') => {
    postJob({
      title: title.trim() || 'Untitled Job',
      company: company.name,
      logoText: company.name.slice(0, 2).toUpperCase(),
      logoBg: '#2563EB',
      salary,
      city: location.split(',')[0].trim() || 'Patna',
      location,
      jobType,
      experience,
      category,
      vacancies: Number(vacancies) || 5,
      status,
      description: [description],
      requirements: ['10th / 12th Pass or above.', 'Good communication skills.'],
    });
    router.push('/employer/manage-jobs');
  };

  return (
    <DashboardShell portal="employer">
      <div className="bg-white rounded-2xl border border-[#eae6f4] p-6">
        <h1 className="text-xl font-extrabold text-[#161326]">Post a Job</h1>

        {/* 3-Step Stepper */}
        <div className="mt-5 flex items-center gap-3 pb-5 border-b border-[#eae6f4]">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <button
                type="button"
                onClick={() => setStep(i)}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer ${
                  i <= step ? 'bg-[#6b21d6] text-white' : 'bg-[#f3eeff] text-[#6e6b80]'
                }`}
              >
                {i < step ? <Check className="w-3.5 h-3.5" /> : i + 1}
              </button>
              <span
                className={`text-[12.5px] font-semibold ${
                  i <= step ? 'text-[#6b21d6]' : 'text-[#6e6b80]'
                }`}
              >
                {s}
              </span>
              {i < steps.length - 1 && <div className="flex-1 h-0.5 bg-[#eae6f4]" />}
            </div>
          ))}
        </div>

        <div className="mt-5 max-w-2xl space-y-4">
          {step === 0 && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-semibold mb-1">Job Title *</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] rounded-lg border border-[#eae6f4] outline-none focus:border-[#6b21d6]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Job Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] rounded-lg border border-[#eae6f4]"
                >
                  {['Delivery', 'Sales', 'Telecaller', 'Accountant', 'IT & Software'].map(
                    (c) => (
                      <option key={c}>{c}</option>
                    ),
                  )}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Job Location *</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] rounded-lg border border-[#eae6f4]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Job Type *</label>
                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] rounded-lg border border-[#eae6f4]"
                >
                  {['Full-time', 'Part-time', 'Contract', 'Internship'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold mb-1">Salary Range *</label>
                <input
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] rounded-lg border border-[#eae6f4]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Experience</label>
                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] rounded-lg border border-[#eae6f4]"
                >
                  {['Fresher', '1-3 Years', '3-5 Years'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold mb-1">Vacancies</label>
                <input
                  type="number"
                  value={vacancies}
                  onChange={(e) => setVacancies(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] rounded-lg border border-[#eae6f4]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[12px] font-semibold mb-1">Job Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-[13px] rounded-lg border border-[#eae6f4]"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="p-4 rounded-xl bg-[#f7f5fc] border border-[#eae6f4] text-[13px] space-y-2">
              <p className="text-base font-extrabold text-[#161326]">{title}</p>
              <p className="text-[#6e6b80]">
                {company.name} • {location} • {jobType}
              </p>
              <p className="font-bold text-[#6b21d6]">{salary}</p>
              <p className="text-[#4b4760] pt-2">{description}</p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-[#eae6f4]">
            <button
              type="button"
              onClick={() => (step === 0 ? publish('Draft') : setStep(step - 1))}
              className="px-4 py-2 rounded-xl border border-[#eae6f4] text-[13px] font-semibold text-[#4b4760] hover:bg-[#f7f5fc] cursor-pointer"
            >
              {step === 0 ? 'Save as Draft' : 'Back'}
            </button>
            <button
              type="button"
              onClick={() => (step < 2 ? setStep(step + 1) : publish('Active'))}
              className="px-5 py-2 rounded-xl bg-[#6b21d6] hover:bg-[#4c1d95] text-white text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              {step < 2 ? (
                <>
                  Next <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                'Publish Job'
              )}
            </button>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
