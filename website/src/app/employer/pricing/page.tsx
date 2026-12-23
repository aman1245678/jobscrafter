'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { useStore } from '@/lib/store';

export default function EmployerPricingPage() {
  const { company, updateCompany } = useStore();
  const [selected, setSelected] = useState(company.plan);

  const plans = [
    {
      name: 'Starter',
      price: '₹999',
      popular: false,
      features: ['Post up to 5 Jobs', 'Access to Applications', 'Basic Support'],
    },
    {
      name: 'Professional',
      price: '₹1,999',
      popular: true,
      features: [
        'Post up to 20 Jobs',
        'Candidate Database',
        'Priority Support',
        'Job Boost (1 Free)',
      ],
    },
    {
      name: 'Business',
      price: '₹3,999',
      popular: false,
      features: [
        'Unlimited Job Posts',
        'Advanced Filters',
        'Dedicated Support',
        'Hiring Assistance',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f5fc]">
      <Navbar portal="employer" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center max-w-xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#161326]">
            Choose a Hiring Plan
          </h1>
          <p className="mt-2 text-[13.5px] text-[#6e6b80]">
            Post jobs, get more applications and hire the best talent for your company.
          </p>
        </div>

        <div className="mt-9 grid md:grid-cols-3 gap-5 items-stretch">
          {plans.map((p) => {
            const active = selected === p.name;
            return (
              <div
                key={p.name}
                className={`bg-white rounded-2xl p-6 flex flex-col justify-between relative ${
                  p.popular
                    ? 'border-2 border-[#6b21d6] shadow-lg'
                    : 'border border-[#eae6f4]'
                }`}
              >
                {p.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#6b21d6] text-white text-[11px] font-bold px-3 py-0.5 rounded-full">
                    Most Popular
                  </span>
                )}

                <div>
                  <h2 className="text-lg font-extrabold text-[#161326]">{p.name}</h2>
                  <p className="mt-2">
                    <span className="text-3xl font-black text-[#161326]">{p.price}</span>
                    <span className="text-[13px] text-[#6e6b80]"> /month</span>
                  </p>
                  <ul className="mt-5 space-y-2.5 text-[13px] text-[#4b4760]">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#16a34a] shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelected(p.name);
                    updateCompany({ plan: p.name });
                  }}
                  className={`mt-6 w-full py-2.5 rounded-xl text-[13px] font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#16a34a] text-white'
                      : p.popular
                        ? 'bg-[#6b21d6] hover:bg-[#4c1d95] text-white'
                        : 'border border-[#6b21d6] text-[#6b21d6] hover:bg-[#f3eeff]'
                  }`}
                >
                  {active ? 'Current Plan ✓' : 'Get Started'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
