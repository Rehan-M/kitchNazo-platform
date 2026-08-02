/**
 * Paste into Supabase Dashboard → SQL Editor, then run.
 *
 * Creates a public `kitchen_assets` bucket and RLS policies for:
 * - authenticated INSERT (upload)
 * - public SELECT (view / download)
 *
 * Safe to re-run: policies are dropped/recreated; bucket is upserted.
 */

-- 1) Public storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'kitchen_assets',
  'kitchen_assets',
  true,
  5242880, -- 5 MB
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'application/pdf'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2) Authenticated users may upload into kitchen_assets
DROP POLICY IF EXISTS "Authenticated users can upload kitchen assets" ON storage.objects;
CREATE POLICY "Authenticated users can upload kitchen assets"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'kitchen_assets');

-- 3) Anyone may view / download kitchen_assets objects
DROP POLICY IF EXISTS "Public can view kitchen assets" ON storage.objects;
CREATE POLICY "Public can view kitchen assets"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'kitchen_assets');
