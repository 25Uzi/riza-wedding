create extension if not exists pgcrypto;

create table if not exists public.wedding_rsvps (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (char_length(guest_name) between 1 and 80),
  phone text not null check (phone ~ '^\+?[0-9]{7,20}$'),
  attendance text not null check (attendance in ('attending', 'declined')),
  event_ids text[] not null check (
    cardinality(event_ids) between 1 and 3
    and event_ids <@ array['mehendi', 'nikkah', 'reception']::text[]
  ),
  guest_count integer not null check (guest_count between 1 and 20),
  note text check (note is null or char_length(note) <= 300),
  source_route text not null default '/' check (char_length(source_route) between 1 and 120),
  created_at timestamptz not null default now()
);

alter table public.wedding_rsvps enable row level security;

revoke all on table public.wedding_rsvps from anon, authenticated;
grant insert (guest_name, phone, attendance, event_ids, guest_count, note, source_route)
  on table public.wedding_rsvps to anon, authenticated;

drop policy if exists "Guests can submit wedding RSVPs" on public.wedding_rsvps;
create policy "Guests can submit wedding RSVPs"
  on public.wedding_rsvps
  for insert
  to anon, authenticated
  with check (
    char_length(guest_name) between 1 and 80
    and phone ~ '^\+?[0-9]{7,20}$'
    and attendance in ('attending', 'declined')
    and cardinality(event_ids) between 1 and 3
    and event_ids <@ array['mehendi', 'nikkah', 'reception']::text[]
    and guest_count between 1 and 20
    and (note is null or char_length(note) <= 300)
    and char_length(source_route) between 1 and 120
  );

comment on table public.wedding_rsvps is
  'Private RSVP responses for the Riza and Ajil wedding invitation. Public users may insert but cannot read rows.';

/*
  Paused feature: private guest media collection.
  Retained as an inactive migration draft for a future post-wedding release.

create table if not exists public.wedding_memories (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null,
  event_id text not null check (event_id in ('mehendi', 'nikkah', 'reception')),
  guest_name text check (guest_name is null or char_length(guest_name) <= 80),
  message text check (message is null or char_length(message) <= 500),
  object_path text not null unique check (char_length(object_path) between 45 and 180),
  original_name text not null check (char_length(original_name) between 1 and 180),
  mime_type text not null check (mime_type in (
    'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif',
    'video/mp4', 'video/quicktime'
  )),
  size_bytes bigint not null check (size_bytes between 1 and 104857600),
  moderation_status text not null default 'pending' check (
    moderation_status in ('pending', 'approved', 'private', 'duplicate', 'rejected', 'archived')
  ),
  gallery_permission boolean not null default false,
  social_permission boolean not null default false,
  consent_confirmed boolean not null check (consent_confirmed = true),
  source_route text not null default '/' check (char_length(source_route) between 1 and 120),
  created_at timestamptz not null default now()
);

create index if not exists wedding_memories_submission_idx
  on public.wedding_memories (submission_id);
create index if not exists wedding_memories_review_idx
  on public.wedding_memories (moderation_status, event_id, created_at desc);

alter table public.wedding_memories enable row level security;

revoke all on table public.wedding_memories from anon, authenticated;
grant insert (
  submission_id, event_id, guest_name, message, object_path, original_name,
  mime_type, size_bytes, gallery_permission, social_permission,
  consent_confirmed, source_route
) on table public.wedding_memories to anon, authenticated;

drop policy if exists "Guests can submit private wedding memories" on public.wedding_memories;
create policy "Guests can submit private wedding memories"
  on public.wedding_memories
  for insert
  to anon, authenticated
  with check (
    event_id in ('mehendi', 'nikkah', 'reception')
    and (guest_name is null or char_length(guest_name) <= 80)
    and (message is null or char_length(message) <= 500)
    and mime_type in (
      'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif',
      'video/mp4', 'video/quicktime'
    )
    and size_bytes between 1 and 104857600
    and gallery_permission in (true, false)
    and social_permission in (true, false)
    and consent_confirmed = true
    and moderation_status = 'pending'
    and char_length(source_route) between 1 and 120
  );

comment on table public.wedding_memories is
  'Private guest photo/video submissions. Public users may insert metadata but cannot read, update, or delete submissions.';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wedding-memories',
  'wedding-memories',
  false,
  104857600,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif',
    'video/mp4', 'video/quicktime'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Guests can upload private wedding memories" on storage.objects;
create policy "Guests can upload private wedding memories"
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'wedding-memories'
    and (storage.foldername(name))[1] in ('mehendi', 'nikkah', 'reception')
    and lower(storage.extension(name)) in ('jpg', 'png', 'webp', 'heic', 'heif', 'mp4', 'mov')
  );

comment on policy "Guests can upload private wedding memories" on storage.objects is
  'Upload-only access. No public SELECT, UPDATE, or DELETE policy exists for the private wedding-memories bucket.';
*/
