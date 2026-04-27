import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co').replace(/\/$/, "");
const supabaseKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder_key').trim();

if (supabaseUrl.includes('placeholder')) {
  console.warn("SUPABASE WARNING: You are using placeholder keys. DB connection will fail.");
}

// Create a single supabase client for interacting with your database
export const supabase = createClient(supabaseUrl, supabaseKey);

export type Job = {
  id: string;
  employer_id: string;
  title: string;
  description: string;
  location: string;
  salary_min: number | null;
  salary_max: number | null;
  is_active: boolean;
  created_at: string;
};

export type Application = {
  id: string;
  job_id: string;
  candidate_id: string;
  responses: Record<string, any>;
  submitted_at: string;
};

export type UserProfile = {
  id: string;
  email: string;
  role: 'employer' | 'candidate';
  name: string;
  created_at: string;
};
