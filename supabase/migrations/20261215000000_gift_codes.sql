-- Gift waiting page (/open): printed cards carry one shared QR code plus a
-- unique handwritten 6-character code. Codes are looked up server-side only
-- (service role); RLS is enabled with no policies, so the anon/authenticated
-- roles can never read gift URLs or recipient details.
create table if not exists public.gift_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  status text not null default 'unassigned' check (status in ('unassigned','scheduled','hold','open')),
  gift_url text,
  unlock_at timestamptz,
  unlock_timezone text,
  recipient_name text,
  giver_name text,
  lines text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.gift_codes enable row level security;

-- Failed/successful code lookups, keyed by a hashed IP, for rate limiting
-- (max 5 wrong tries per 10 minutes). No raw IPs are stored.
create table if not exists public.gift_code_attempts (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  success boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists gift_code_attempts_ip_time_idx on public.gift_code_attempts (ip_hash, created_at desc);
alter table public.gift_code_attempts enable row level security;
