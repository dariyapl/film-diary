-- Выполните целиком в Supabase → SQL Editor → New query → Run

create table if not exists public.entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title       text not null,
  poster_url  text,
  year        int,
  type        text not null default 'Фильм',
  genres      text[] not null default '{}',
  tags        text[] not null default '{}',
  watched_at  date,
  season      text,
  r_story      smallint not null default 5 check (r_story between 1 and 10),
  r_actors     smallint not null default 5 check (r_actors between 1 and 10),
  r_visual     smallint not null default 5 check (r_visual between 1 and 10),
  r_sound      smallint not null default 5 check (r_sound between 1 and 10),
  r_atmosphere smallint not null default 5 check (r_atmosphere between 1 and 10),
  favorite    boolean not null default false,
  notes       text not null default '',
  overview    text not null default '',
  status      text not null default 'Просмотрено',
  created_at  timestamptz not null default now()
);

create index if not exists entries_user_idx on public.entries(user_id);

-- Изоляция данных: каждый видит и меняет только свои записи
alter table public.entries enable row level security;

create policy "own select" on public.entries for select using (auth.uid() = user_id);
create policy "own insert" on public.entries for insert with check (auth.uid() = user_id);
create policy "own update" on public.entries for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own delete" on public.entries for delete using (auth.uid() = user_id);

-- Хранилище загруженных постеров (папка = id пользователя)
insert into storage.buckets (id, name, public) values ('posters', 'posters', true)
on conflict (id) do nothing;

create policy "posters read"   on storage.objects for select using (bucket_id = 'posters');
create policy "posters insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'posters' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "posters delete" on storage.objects for delete to authenticated
  using (bucket_id = 'posters' and (storage.foldername(name))[1] = auth.uid()::text);
