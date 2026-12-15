-- VendorConnect Supabase (PostgreSQL) Schema
-- Run this script once in your Supabase Dashboard -> SQL Editor

create table if not exists public.vendors (
  vendor_id text primary key,
  full_name text not null,
  mobile text not null unique,
  email text not null unique,
  password_hash text not null,
  business_name text not null,
  category text not null,
  address text not null,
  city text not null,
  locality text not null,
  description text not null,
  operating_hours text not null,
  photo_url text default '',
  documents jsonb not null default '[]'::jsonb,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  rejection_reason text default '',
  missing_document_note text default '',
  is_visible boolean not null default true,
  is_active boolean not null default true,
  featured boolean not null default false,
  coordinates jsonb not null default '{"lat": 12.9716, "lng": 77.5946, "mapX": 50, "mapY": 50}'::jsonb,
  lat double precision,
  lng double precision,
  reviewed_by text default '',
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_vendors_status on public.vendors (status);
create index if not exists idx_vendors_city on public.vendors (city);
create index if not exists idx_vendors_lat_lng on public.vendors (lat, lng);

create table if not exists public.admins (
  admin_id text primary key,
  full_name text not null,
  email text not null unique,
  designation text default 'Municipal Licensing Officer',
  department text default 'Urban Street Vending Cell',
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  announcement_id text primary key,
  title text not null,
  title_kn text default '',
  category text default 'Municipal Notice',
  content text not null,
  content_kn text default '',
  priority text default 'Normal' check (priority in ('Normal', 'Important', 'Urgent')),
  published_by text default 'Municipal Urban Vending Cell',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  ticket_id text primary key,
  vendor_id text,
  requester_name text not null,
  requester_contact text not null,
  category text default 'General Question',
  subject text not null,
  message text not null,
  status text default 'Open' check (status in ('Open', 'In Progress', 'Resolved')),
  admin_response text default '',
  responded_by text default '',
  responded_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_support_vendor_id on public.support_tickets (vendor_id);

create table if not exists public.notifications (
  notification_id text primary key,
  recipient_role text not null check (recipient_role in ('vendor', 'admin')),
  recipient_id text not null,
  type text not null,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_recipient on public.notifications (recipient_role, recipient_id);

create table if not exists public.reviews (
  review_id text primary key,
  vendor_id text not null references public.vendors (vendor_id) on delete cascade,
  reviewer_name text not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_vendor_id on public.reviews (vendor_id);

-- Enable Row Level Security (the Express server uses SUPABASE_SERVICE_ROLE_KEY,
-- which safely bypasses RLS on the backend while preventing direct public table access).
alter table public.vendors enable row level security;
alter table public.admins enable row level security;
alter table public.announcements enable row level security;
alter table public.support_tickets enable row level security;
alter table public.notifications enable row level security;
alter table public.reviews enable row level security;

-- Grant backend service_role explicit table access (required for Data API / sb_secret_ keys)
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
alter default privileges in schema public grant all privileges on tables to service_role;

