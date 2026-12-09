-- CyberCamp Stage 0/1 Core Database Schema (Supabase PostgreSQL)
-- Enables UUIDs and Row Level Security (RLS) across all user-scoped tables.

create extension if not exists "pgcrypto";

-- 1. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  email text unique,
  role text not null default 'user' check (role in ('user', 'moderator', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. Detection Rules (Admin-configurable patterns)
create table if not exists public.detection_rules (
  id uuid primary key default gen_random_uuid(),
  rule_code text unique not null,
  rule_name text not null,
  category text not null check (category in ('phishing', 'digital_arrest', 'malicious_url', 'suspicious_app')),
  bucket text not null check (bucket in ('suspicious_keywords', 'phishing_patterns', 'deceptive_url', 'financial_or_identity', 'threat_intelligence')),
  pattern text not null,
  severity text not null check (severity in ('low', 'medium', 'high', 'critical')),
  points integer not null check (points >= 0 and points <= 25),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.detection_rules enable row level security;

create policy "Anyone can read active detection rules"
  on public.detection_rules for select
  using (active = true);

create policy "Admins can manage detection rules"
  on public.detection_rules for all
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- 3. Scans (Opt-in history; avoids storing raw sensitive PII by default)
create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  input_type text not null check (input_type in ('text', 'url', 'app')),
  input_hash text not null,
  redacted_preview text not null,
  risk_score integer not null check (risk_score >= 0 and risk_score <= 100),
  risk_level text not null check (risk_level in ('low', 'moderate', 'high', 'critical')),
  threat_category text not null,
  confidence text not null check (confidence in ('low', 'medium', 'high')),
  detection_method text not null default 'hybrid-deterministic',
  score_breakdown jsonb not null default '{}'::jsonb,
  recommendations jsonb not null default '[]'::jsonb,
  explanation text not null,
  retain_until timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now()
);

alter table public.scans enable row level security;

create policy "Users can view only their own scans"
  on public.scans for select
  using (auth.uid() = user_id);

create policy "Users can insert only their own scans"
  on public.scans for insert
  with check (auth.uid() = user_id);

create policy "Users can delete only their own scans"
  on public.scans for delete
  using (auth.uid() = user_id);

-- 4. Scan Findings (Evidence linked to a scan)
create table if not exists public.scan_findings (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references public.scans(id) on delete cascade,
  rule_code text not null,
  name text not null,
  category text not null,
  severity text not null check (severity in ('low', 'medium', 'high', 'critical')),
  points integer not null default 0,
  evidence text,
  description text not null,
  created_at timestamptz not null default now()
);

alter table public.scan_findings enable row level security;

create policy "Users can view findings for their own scans"
  on public.scan_findings for select
  using (
    exists (
      select 1 from public.scans s
      where s.id = scan_id and s.user_id = auth.uid()
    )
  );

create policy "Users can insert findings for their own scans"
  on public.scan_findings for insert
  with check (
    exists (
      select 1 from public.scans s
      where s.id = scan_id and s.user_id = auth.uid()
    )
  );

-- 5. Threat Intelligence Cache (Respects API rate limits via TTL)
create table if not exists public.threat_intelligence (
  id uuid primary key default gen_random_uuid(),
  indicator text unique not null,
  indicator_type text not null check (indicator_type in ('url', 'domain', 'sha256')),
  source text not null,
  threat_type text not null,
  verdict text not null check (verdict in ('malicious', 'suspicious', 'clean', 'unknown')),
  raw_summary jsonb not null default '{}'::jsonb,
  last_checked timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

alter table public.threat_intelligence enable row level security;

create policy "Authenticated users can read cached threat intelligence"
  on public.threat_intelligence for select
  using (auth.role() = 'authenticated');

-- 6. App Analysis Metadata
create table if not exists public.app_analysis (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references public.scans(id) on delete cascade,
  app_name text not null,
  package_name text not null,
  developer_name text,
  install_source text,
  permissions jsonb not null default '[]'::jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.app_analysis enable row level security;

create policy "Users can view their own app analyses"
  on public.app_analysis for select
  using (
    exists (
      select 1 from public.scans s
      where s.id = scan_id and s.user_id = auth.uid()
    )
  );
