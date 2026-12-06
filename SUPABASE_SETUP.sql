-- Jalankan skrip ini di Supabase Dashboard -> SQL Editor -> New Query

-- 1. Tabel metadata foto photobooth
create table if not exists public.photobooth_photos (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  storage_path text not null,
  caption text not null default '',
  frame text not null default 'polaroid',
  delete_token text not null,
  created_at timestamptz not null default now()
);

alter table public.photobooth_photos enable row level security;

grant select, insert on table public.photobooth_photos to anon, authenticated;

-- Semua pengunjung dapat melihat daftar foto di dinding photobooth
drop policy if exists "Publik bisa melihat foto photobooth" on public.photobooth_photos;
create policy "Publik bisa melihat foto photobooth"
  on public.photobooth_photos
  for select
  to anon, authenticated
  using (true);

-- Pengunjung dapat menambahkan foto baru (dengan batas panjang caption)
drop policy if exists "Publik bisa mengunggah foto photobooth" on public.photobooth_photos;
create policy "Publik bisa mengunggah foto photobooth"
  on public.photobooth_photos
  for insert
  to anon, authenticated
  with check (char_length(caption) <= 60);

-- 2. Fungsi aman agar pengunjung hanya bisa menghapus fotonya sendiri via delete_token
create or replace function public.delete_photobooth_photo(p_id uuid, p_token text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_count integer;
begin
  delete from public.photobooth_photos
  where id = p_id
    and delete_token = p_token;

  get diagnostics deleted_count = row_count;
  return deleted_count > 0;
end;
$$;

grant execute on function public.delete_photobooth_photo(uuid, text) to anon, authenticated;

-- 3. Bucket Storage publik untuk menyimpan file gambar photobooth
insert into storage.buckets (id, name, public)
values ('photobooth', 'photobooth', true)
on conflict (id) do update set public = true;

drop policy if exists "Publik bisa membaca file photobooth" on storage.objects;
create policy "Publik bisa membaca file photobooth"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'photobooth');

drop policy if exists "Publik bisa mengunggah file photobooth" on storage.objects;
create policy "Publik bisa mengunggah file photobooth"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'photobooth');
