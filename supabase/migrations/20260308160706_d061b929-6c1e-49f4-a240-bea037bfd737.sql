
-- Add is_published column to homework
ALTER TABLE public.homework ADD COLUMN IF NOT EXISTS is_published boolean NOT NULL DEFAULT false;

-- Add teacher_name column to homework for display purposes
ALTER TABLE public.homework ADD COLUMN IF NOT EXISTS teacher_name text DEFAULT '';

-- Enable realtime for homework
ALTER PUBLICATION supabase_realtime ADD TABLE public.homework;
