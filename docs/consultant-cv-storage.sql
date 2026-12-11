begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'consultant-cvs', 'consultant-cvs', false, 10485760,
  array['application/pdf', 'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Restrictive guard also applies if another storage policy grants broad access.
drop policy if exists "Consultant CVs require ownership" on storage.objects;
create policy "Consultant CVs require ownership" on storage.objects
as restrictive for all to anon, authenticated
using (
  bucket_id <> 'consultant-cvs'
  or name = (select auth.uid())::text || '/cv'
)
with check (
  bucket_id <> 'consultant-cvs'
  or name = (select auth.uid())::text || '/cv'
);

drop policy if exists "Read own consultant CV" on storage.objects;
create policy "Read own consultant CV" on storage.objects for select to authenticated
using (bucket_id = 'consultant-cvs' and name = (select auth.uid())::text || '/cv');

drop policy if exists "Upload own consultant CV" on storage.objects;
create policy "Upload own consultant CV" on storage.objects for insert to authenticated
with check (bucket_id = 'consultant-cvs' and name = (select auth.uid())::text || '/cv');

drop policy if exists "Replace own consultant CV" on storage.objects;
create policy "Replace own consultant CV" on storage.objects for update to authenticated
using (bucket_id = 'consultant-cvs' and name = (select auth.uid())::text || '/cv')
with check (bucket_id = 'consultant-cvs' and name = (select auth.uid())::text || '/cv');

commit;
