-- Run this SQL in your Supabase SQL Editor to create the tables, roles, and RLS policies.

-- Create users table profile (extends Supabase Auth)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('employer', 'candidate')),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create jobs table
CREATE TABLE public.jobs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employer_id UUID REFERENCES public.users(id) NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT NOT NULL,
  salary_min INTEGER,
  salary_max INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create applications table (responses are stored as JSONB for dynamic form)
CREATE TABLE public.applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID REFERENCES public.jobs(id) NOT NULL,
  candidate_id UUID REFERENCES public.users(id) NOT NULL,
  responses JSONB NOT NULL,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(job_id, candidate_id) -- A candidate can only apply once per job
);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- +++ RLS POLICIES +++

-- USERS: Users can read their own profile
CREATE POLICY "Users can view own profile" 
ON public.users FOR SELECT 
USING (auth.uid() = id);

-- USERS: Users can insert their own profile on signup
CREATE POLICY "Users can insert their own profile" 
ON public.users FOR INSERT 
WITH CHECK (auth.uid() = id);

-- JOBS: Anyone can view active jobs
CREATE POLICY "Anyone can view active jobs" 
ON public.jobs FOR SELECT 
USING (is_active = true);

-- JOBS: Employers can view, insert, and update their own jobs
CREATE POLICY "Employers can manage own jobs" 
ON public.jobs FOR ALL 
USING (
  auth.uid() = employer_id 
  AND EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'employer')
);

-- APPLICATIONS: Candidates can insert applications
CREATE POLICY "Candidates can create applications" 
ON public.applications FOR INSERT 
WITH CHECK (
  auth.uid() = candidate_id 
  AND EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'candidate')
);

-- APPLICATIONS: Candidates can view their own applications
CREATE POLICY "Candidates can view own applications" 
ON public.applications FOR SELECT 
USING (auth.uid() = candidate_id);

-- APPLICATIONS: Employers can view applications for their jobs
CREATE POLICY "Employers can view applications for their jobs" 
ON public.applications FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.jobs 
    WHERE public.jobs.id = public.applications.job_id 
    AND public.jobs.employer_id = auth.uid()
  )
);
