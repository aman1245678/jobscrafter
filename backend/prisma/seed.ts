import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10);
  const adminHash = await bcrypt.hash('admin123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@jobscrafter.com' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'admin@jobscrafter.com',
      phone: '+91 9000000001',
      passwordHash: adminHash,
      role: UserRole.ADMIN,
      roleTitle: 'Platform Administrator',
      isVerified: true,
    },
  });

  await prisma.platformSetting.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      siteName: 'Jobscrafter',
      supportEmail: 'support@jobscrafter.com',
      autoApproveJobs: false,
      maintenanceMode: false,
      jobExpiryDays: 30,
    },
  });

  const employer = await prisma.user.upsert({
    where: { email: 'hr@dleaftech.com' },
    update: {},
    create: {
      name: 'Dleaftech HR',
      email: 'hr@dleaftech.com',
      phone: '+91 9876500100',
      passwordHash,
      role: UserRole.EMPLOYER,
      location: 'Patna, Bihar',
      companyName: 'Dleaftech Pvt. Ltd.',
      companyIndustry: 'IT Services & Software',
      companyWebsite: 'www.dleaftech.com',
      companyAbout:
        'We are a technology company providing modern software, mobile apps, and digital hiring solutions across India.',
      hiringPlan: 'Professional',
    },
  });

  const deepak = await prisma.user.upsert({
    where: { email: 'deepak@yopmail.com' },
    update: {},
    create: {
      name: 'Deepak Yadav',
      email: 'deepak@yopmail.com',
      phone: '+91 9876543210',
      passwordHash,
      role: UserRole.CANDIDATE,
      roleTitle: 'Job Seeker',
      location: 'Patna, Bihar',
      avatarUrl: '/images/avatar_deepak.jpg',
      profileComplete: 80,
      summary:
        'Dedicated and detail-oriented professional with hands-on experience in sales, delivery operations, and customer handling.',
      education: 'B.Com — Patna University (2024)',
      experience: 'Retail Sales Intern at Reliance Retail (6 months)',
      expectedSalary: '₹18,000/month',
      skills: ['Communication', 'Customer Handling', 'MS Excel', 'Two-wheeler Driving'],
      languages: ['Hindi', 'English'],
    },
  });

  const amit = await prisma.user.upsert({
    where: { email: 'amit.kumar@gmail.com' },
    update: {},
    create: {
      name: 'Amit Kumar',
      email: 'amit.kumar@gmail.com',
      phone: '+91 9876500011',
      passwordHash,
      role: UserRole.CANDIDATE,
      roleTitle: 'Delivery Executive',
      location: 'Patna, Bihar',
      avatarUrl: '/images/avatar_deepak.jpg',
      summary:
        'Experienced delivery executive with good knowledge of local routes and customer handling.',
      education: '12th Pass — BSEB Patna',
      experience: '1 Year Exp.',
      expectedSalary: '₹18,000/month',
      skills: ['Two-wheeler Driving', 'Route Knowledge', 'Customer Service'],
    },
  });

  const rohit = await prisma.user.upsert({
    where: { email: 'rohit.singh@gmail.com' },
    update: {},
    create: {
      name: 'Rohit Singh',
      email: 'rohit.singh@gmail.com',
      phone: '+91 9876500022',
      passwordHash,
      role: UserRole.CANDIDATE,
      roleTitle: 'Field Sales Executive',
      location: 'Patna, Bihar',
      summary: 'Energetic graduate looking to start a career in field sales.',
      education: 'BBA — Patna University',
      experience: 'Fresher',
      expectedSalary: '₹15,000/month',
      skills: ['Communication', 'Negotiation', 'MS Office'],
    },
  });

  const existingJobs = await prisma.job.count();
  if (existingJobs === 0) {
    const jobsData = [
      {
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
        vacancies: 25,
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
        employerId: employer.id,
      },
      {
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
        vacancies: 12,
        status: 'Active',
        description: [
          'Onboard new restaurant partners in assigned area.',
          'Achieve weekly and monthly sales targets.',
          'Build strong relationships with partners.',
        ],
        requirements: [
          '12th Pass or Graduate.',
          'Good communication skills & Android smartphone.',
        ],
        employerId: employer.id,
      },
      {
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
        vacancies: 8,
        status: 'Active',
        description: [
          'Assist customers in selecting products.',
          'Maintain store displays and stock.',
          'Handle billing and customer queries.',
        ],
        requirements: ['12th Pass / Graduate.', 'Basic computer knowledge.'],
        employerId: employer.id,
      },
      {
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
        vacancies: 30,
        status: 'Active',
        description: [
          'Pick, pack and sort customer shipments.',
          'Maintain inventory accuracy.',
        ],
        requirements: ['10th / 12th Pass.', 'Willing to work in shifts.'],
        employerId: employer.id,
      },
      {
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
        vacancies: 15,
        status: 'Active',
        description: [
          'Make outbound calls to potential customers.',
          'Explain products and plans clearly.',
        ],
        requirements: ['12th Pass or above.', 'Fluent in Hindi & English.'],
        employerId: employer.id,
      },
      {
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
        vacancies: 2,
        status: 'Expired',
        description: [
          'Manage accounts, ledgers and GST filings.',
          'Prepare monthly financial reports.',
        ],
        requirements: ['B.Com with Tally & MS Excel knowledge.'],
        employerId: employer.id,
      },
    ];

    const createdJobs = [];
    for (const j of jobsData) {
      createdJobs.push(await prisma.job.create({ data: j }));
    }

    await prisma.application.createMany({
      data: [
        { jobId: createdJobs[0].id, candidateId: amit.id, status: 'Shortlisted' },
        { jobId: createdJobs[1].id, candidateId: rohit.id, status: 'Under Review' },
        { jobId: createdJobs[2].id, candidateId: deepak.id, status: 'Shortlisted' },
      ],
      skipDuplicates: true,
    });
  }

  console.log('Jobscrafter PostgreSQL seed complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
