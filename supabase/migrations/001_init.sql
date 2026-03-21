-- Enable required extensions
create extension if not exists "pgcrypto";

-- Projects table
create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  address text,
  architect_name text,
  architect_firm text,
  created_at timestamptz default now()
);

-- Submittals table
create table if not exists submittals (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects not null,
  submittal_number text not null,
  title text not null,
  submittal_type text not null,
  spec_section text,
  trade text,
  revision integer default 0,
  status text default 'pending',
  review_token text unique default encode(gen_random_bytes(16), 'hex'),
  reviewer_name text,
  review_notes text,
  reviewed_at timestamptz,
  due_date date,
  required_on_site date,
  created_at timestamptz default now()
);

-- Row Level Security
alter table projects enable row level security;
alter table submittals enable row level security;

-- Projects policies
create policy "Users can view their own projects"
  on projects for select
  using (auth.uid() = user_id);

create policy "Users can insert their own projects"
  on projects for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own projects"
  on projects for update
  using (auth.uid() = user_id);

create policy "Users can delete their own projects"
  on projects for delete
  using (auth.uid() = user_id);

-- Submittals policies (via project ownership)
create policy "Users can view submittals for their projects"
  on submittals for select
  using (
    project_id in (
      select id from projects where user_id = auth.uid()
    )
  );

create policy "Users can insert submittals for their projects"
  on submittals for insert
  with check (
    project_id in (
      select id from projects where user_id = auth.uid()
    )
  );

create policy "Users can update submittals for their projects"
  on submittals for update
  using (
    project_id in (
      select id from projects where user_id = auth.uid()
    )
  );

create policy "Users can delete submittals for their projects"
  on submittals for delete
  using (
    project_id in (
      select id from projects where user_id = auth.uid()
    )
  );

-- Public read for review by token (architect access)
create policy "Public can read submittal by review token"
  on submittals for select
  using (review_token is not null);

-- Indexes for performance
create index if not exists projects_user_id_idx on projects (user_id);
create index if not exists submittals_project_id_idx on submittals (project_id);
create index if not exists submittals_review_token_idx on submittals (review_token);
create index if not exists submittals_status_idx on submittals (status);
