
-- Add schedule columns to exam_subjects
ALTER TABLE public.exam_subjects ADD COLUMN IF NOT EXISTS exam_date date;
ALTER TABLE public.exam_subjects ADD COLUMN IF NOT EXISTS start_time time;
ALTER TABLE public.exam_subjects ADD COLUMN IF NOT EXISTS end_time time;
ALTER TABLE public.exam_subjects ADD COLUMN IF NOT EXISTS shift text DEFAULT 'Morning';

-- Enable realtime for exams and exam_subjects
ALTER PUBLICATION supabase_realtime ADD TABLE public.exams;
ALTER PUBLICATION supabase_realtime ADD TABLE public.exam_subjects;
