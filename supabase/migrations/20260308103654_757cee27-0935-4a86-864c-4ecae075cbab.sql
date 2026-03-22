
-- Add array columns for multiple classes and subjects
ALTER TABLE public.teachers ADD COLUMN IF NOT EXISTS assigned_classes text[] DEFAULT '{}';
ALTER TABLE public.teachers ADD COLUMN IF NOT EXISTS subjects text[] DEFAULT '{}';

-- Migrate existing data from single columns to arrays
UPDATE public.teachers 
SET assigned_classes = ARRAY[assigned_class] 
WHERE assigned_class IS NOT NULL AND assigned_class != '' AND (assigned_classes IS NULL OR assigned_classes = '{}');

UPDATE public.teachers 
SET subjects = ARRAY[subject] 
WHERE subject IS NOT NULL AND subject != '' AND (subjects IS NULL OR subjects = '{}');

-- Enable realtime for teachers table
ALTER PUBLICATION supabase_realtime ADD TABLE public.teachers;
