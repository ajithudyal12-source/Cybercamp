-- CyberCamp Stage 3 Schema: Community Reporting, Threat Alerts, Quizzes, Achievements, and Audit Logs

create table if not exists public.scam_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  category text not null check (category in ('phishing', 'digital_arrest', 'malicious_url', 'suspicious_app', 'upi_fraud')),
  channel text not null check (channel in ('sms', 'whatsapp', 'call', 'email', 'website', 'apk')),
  indicator text not null,
  description text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  moderator_notes text,
  created_at timestamptz not null default now()
);

alter table public.scam_reports enable row level security;

create policy "Anyone can view approved scam alerts"
  on public.scam_reports for select
  using (status = 'approved');

create policy "Authenticated users can submit scam reports"
  on public.scam_reports for insert
  with check (auth.uid() = user_id or user_id is null);

create policy "Admins and moderators can manage scam reports"
  on public.scam_reports for all
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('admin', 'moderator')
    )
  );

create table if not exists public.awareness_courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  course_id uuid references public.awareness_courses(id) on delete set null,
  passing_score integer not null default 70
);

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  question text not null,
  options jsonb not null,
  correct_index integer not null,
  explanation text not null
);

create table if not exists public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  participant_name text not null,
  quiz_id uuid references public.quizzes(id) on delete set null,
  score integer not null,
  total_questions integer not null,
  passed boolean not null,
  certificate_code text unique not null,
  created_at timestamptz not null default now()
);

alter table public.quiz_results enable row level security;

create policy "Users can view their own quiz results"
  on public.quiz_results for select
  using (auth.uid() = user_id);

create policy "Users can insert their own quiz results"
  on public.quiz_results for insert
  with check (auth.uid() = user_id);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  title text not null,
  points integer not null default 50
);

create table if not exists public.user_achievements (
  user_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  awarded_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  actor_label text not null,
  action text not null,
  target_id text,
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;

create policy "Admins can view and create audit logs"
  on public.audit_logs for all
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );
