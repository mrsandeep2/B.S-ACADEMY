
-- Create gallery_items table
CREATE TABLE public.gallery_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Sports', 'Cultural', 'Academics', 'Events')),
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video')),
  media_url TEXT NOT NULL,
  thumbnail_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;

-- Public read access (anyone can view gallery)
CREATE POLICY "Anyone can view gallery items"
  ON public.gallery_items FOR SELECT
  USING (true);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.gallery_items;

-- Create storage bucket for gallery media
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('gallery', 'gallery', true, 52428800);

-- Storage policies: public read
CREATE POLICY "Public read gallery"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'gallery');

-- Authenticated users can upload to gallery
CREATE POLICY "Authenticated upload gallery"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'gallery');

-- Authenticated users can update gallery files
CREATE POLICY "Authenticated update gallery"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'gallery');

-- Authenticated users can delete gallery files
CREATE POLICY "Authenticated delete gallery"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'gallery');
