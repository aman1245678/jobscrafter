# Jobscrafter — Full-Stack Job Portal (Candidate + Employer + Admin)

Complete production-ready full-stack job portal built with **Next.js 15 (App Router + Tailwind CSS)**, **Node.js + Express + WebSocket (`ws`)**, **Prisma ORM + PostgreSQL**, and **Zoho ZeptoMail**.

## Structure
- `backend/` — Node.js + Express + TypeScript + Prisma + PostgreSQL + Native WebSocket (`/ws`) + ZeptoMail Email OTP & Notifications + ATS Resume Scorer.
- `website/` — Next.js 15 Frontend with **28 routes**:
  - **Candidate Portal**: Home, Find Jobs, Job Details + Apply Success, Pro Multi-Template A4 Resume Studio (`/resume-builder`), Public Shareable Portfolio (`/u/[username]` & `/candidate/portfolio`), Dashboard, Applications, Saved Jobs, Job Alerts, Live WebSocket Chat, Profile.
  - **Employer Portal**: Employer Home, 3-Step Post a Job, Dashboard, Manage Jobs, ATS-Ranked Candidates + Auto-Shortlist, Candidate Profile + Interview Scheduler, Live WebSocket Chat, Hiring Plans, Company Profile.
  - **Admin Panel (`/admin`)**: Dashboard KPIs, Users & Employer Verification, Job Moderation, Reports & Support Tickets, Platform Settings.

## Quick Start

### 1. Backend (`backend/`)
```bash
cd backend
cp .env.example .env   # Fill DATABASE_URL & ZEPTOMAIL_TOKEN
npm install
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
npm run dev
```
Runs HTTP API on `http://localhost:5000` and WebSocket on `ws://localhost:5000/ws`.

### 2. Website (`website/`)
```bash
cd website
cp .env.example .env.local
npm install
npm run dev
```
Runs on `http://localhost:3000`.
