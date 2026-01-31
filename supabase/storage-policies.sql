-- Storage Bucket and Policies for Trade Screenshots
-- Run this AFTER creating the bucket in Supabase Dashboard

-- First, create the bucket in Supabase Dashboard:
-- 1. Go to Storage in the Supabase Dashboard
-- 2. Click "Create new bucket"
-- 3. Name: trade-screenshots
-- 4. Public: false (unchecked)
-- 5. File size limit: 10485760 (10MB)
-- 6. Allowed MIME types: image/jpeg, image/png, image/gif, image/webp

-- Then run these policies:

-- Allow users to upload screenshots to their own folder
CREATE POLICY "Users can upload screenshots to their folder"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'trade-screenshots'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to view their own screenshots
CREATE POLICY "Users can view their own screenshots"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'trade-screenshots'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to update their own screenshots
CREATE POLICY "Users can update their own screenshots"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'trade-screenshots'
    AND auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
    bucket_id = 'trade-screenshots'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to delete their own screenshots
CREATE POLICY "Users can delete their own screenshots"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'trade-screenshots'
    AND auth.uid()::text = (storage.foldername(name))[1]
);
