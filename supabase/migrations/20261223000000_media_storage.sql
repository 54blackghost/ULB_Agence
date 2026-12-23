-- Images envoyées depuis /admin : stockées dans Supabase Storage, lisibles par tous via leur lien.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Le bucket est public : la lecture par lien ne demande aucune policy.
-- Seuls les admins (table public.admins) peuvent envoyer, remplacer ou supprimer.
create policy "media : envoi admin" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
create policy "media : modification admin" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin()) with check (bucket_id = 'media' and public.is_admin());
create policy "media : suppression admin" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());
