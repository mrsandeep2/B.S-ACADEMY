
CREATE TABLE public.hero_banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text NOT NULL,
  badge text NOT NULL DEFAULT '',
  image_url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.hero_banners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active banners"
  ON public.hero_banners
  FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage banners"
  ON public.hero_banners
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create storage bucket for banner images
INSERT INTO storage.buckets (id, name, public)
VALUES ('hero-banners', 'hero-banners', true);

CREATE POLICY "Anyone can view banner images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'hero-banners');

CREATE POLICY "Authenticated users can upload banner images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'hero-banners');

CREATE POLICY "Authenticated users can update banner images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'hero-banners');

CREATE POLICY "Authenticated users can delete banner images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'hero-banners');
