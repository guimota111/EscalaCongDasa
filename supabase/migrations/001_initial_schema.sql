-- Patologistas
create table pathologists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('fixed', 'rotating', 'weekend_helper')),
  hospitals text[] default array['HOBRA', 'HAC'],
  fixed_days text[],
  fixed_hospital text check (fixed_hospital in ('HOBRA', 'HAC')),
  is_juliana boolean default false,
  active boolean default true,
  created_at timestamptz default now()
);

-- Slots da escala
create table schedule_slots (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  hospital text not null check (hospital in ('HOBRA', 'HAC')),
  pathologist_id uuid references pathologists(id) on delete set null,
  slot_type text not null check (slot_type in ('weekday', 'weekend', 'holiday')),
  is_manual_override boolean default false,
  notes text,
  created_at timestamptz default now(),
  unique(date, hospital)
);

-- Férias
create table vacations (
  id uuid primary key default gen_random_uuid(),
  pathologist_id uuid not null references pathologists(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  notes text,
  created_at timestamptz default now()
);

-- Feriados
create table holidays (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  name text not null,
  type text not null check (type in ('national', 'district')),
  created_at timestamptz default now()
);

-- Contadores de rodízio
create table rotation_counters (
  id uuid primary key default gen_random_uuid(),
  hospital text not null check (hospital in ('HOBRA', 'HAC')),
  day_of_week text check (day_of_week in ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')),
  pathologist_id uuid not null references pathologists(id) on delete cascade,
  last_assigned_at date,
  count integer default 0,
  updated_at timestamptz default now(),
  unique(hospital, day_of_week, pathologist_id)
);

-- Log de trocas manuais
create table schedule_swaps (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  hospital text check (hospital in ('HOBRA', 'HAC')),
  old_pathologist_id uuid references pathologists(id) on delete set null,
  new_pathologist_id uuid references pathologists(id) on delete set null,
  reason text,
  created_at timestamptz default now()
);

-- Índices para melhor performance
create index idx_schedule_slots_date on schedule_slots(date);
create index idx_schedule_slots_pathologist on schedule_slots(pathologist_id);
create index idx_schedule_slots_hospital on schedule_slots(hospital);
create index idx_vacations_pathologist on vacations(pathologist_id);
create index idx_vacations_dates on vacations(start_date, end_date);
create index idx_holidays_date on holidays(date);
