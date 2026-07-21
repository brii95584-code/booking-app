create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  user_type text default 'customer' check (user_type in ('customer','provider','admin')),
  avatar_url text,
  phone text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create table if not exists public.providers (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references public.profiles(id) on delete cascade,
  business_name text not null,
  category text,
  description text,
  location text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.providers enable row level security;

create policy "Users can manage their providers" on public.providers
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create table if not exists public.bookings (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid references public.profiles(id) on delete set null,
  provider_id uuid references public.providers(id) on delete set null,
  status text default 'pending' check (status in ('pending','confirmed','completed','cancelled')),
  service_name text,
  booking_date timestamptz,
  amount numeric(10,2) default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.bookings enable row level security;

create policy "Users can view their own bookings" on public.bookings
  for select using (auth.uid() = customer_id or auth.uid() in (
    select owner_id from public.providers where id = provider_id
  ));

create policy "Customers can create bookings" on public.bookings
  for insert with check (auth.uid() = customer_id);

create table if not exists public.favorites (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade,
  provider_id uuid references public.providers(id) on delete cascade,
  created_at timestamptz default now(),
  unique (user_id, provider_id)
);

alter table public.favorites enable row level security;

create policy "Users can manage own favorites" on public.favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, user_type)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)), 'customer');
  return new;
end;
$$;

create or replace trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
