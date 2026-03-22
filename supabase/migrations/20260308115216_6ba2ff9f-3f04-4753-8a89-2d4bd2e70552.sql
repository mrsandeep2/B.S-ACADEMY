
-- Create mentor_profiles table for public "Our Team" section
CREATE TABLE public.mentor_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  subject text NOT NULL DEFAULT '',
  photo_url text DEFAULT NULL,
  facebook_url text DEFAULT '',
  instagram_url text DEFAULT '',
  twitter_url text DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.mentor_profiles ENABLE ROW LEVEL SECURITY;

-- Anyone can view active profiles
CREATE POLICY "Anyone can view mentor profiles"
ON public.mentor_profiles FOR SELECT
USING (true);

-- Admins can manage
CREATE POLICY "Admins can manage mentor profiles"
ON public.mentor_profiles FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
