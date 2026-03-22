
-- Add admission_no and assigned_class columns to teachers table
ALTER TABLE public.teachers ADD COLUMN IF NOT EXISTS admission_no text;
ALTER TABLE public.teachers ADD COLUMN IF NOT EXISTS assigned_class text;

-- Create teacher_results table for draft results uploaded by teachers
CREATE TABLE IF NOT EXISTS public.teacher_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_user_id uuid NOT NULL,
  student_name text NOT NULL,
  student_admission_no text,
  class text NOT NULL,
  session text NOT NULL DEFAULT '2024-25',
  subject text NOT NULL DEFAULT '',
  marks_obtained numeric NOT NULL DEFAULT 0,
  total_marks numeric NOT NULL DEFAULT 0,
  percentage numeric,
  grade text,
  is_published boolean NOT NULL DEFAULT false,
  published_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.teacher_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teachers insert own results" ON public.teacher_results
FOR INSERT TO authenticated
WITH CHECK (teacher_user_id = auth.uid());

CREATE POLICY "Teachers view own results" ON public.teacher_results
FOR SELECT TO authenticated
USING (teacher_user_id = auth.uid());

CREATE POLICY "Admins manage all teacher results" ON public.teacher_results
FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create attendance table
CREATE TABLE IF NOT EXISTS public.attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_user_id uuid NOT NULL,
  student_admission_no text,
  student_name text NOT NULL,
  class text NOT NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'present',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(student_admission_no, date)
);

ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Teachers manage own attendance" ON public.attendance
FOR ALL TO authenticated
USING (teacher_user_id = auth.uid())
WITH CHECK (teacher_user_id = auth.uid());

CREATE POLICY "Admins manage all attendance" ON public.attendance
FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Enable realtime for teacher_results so admin can see updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.teacher_results;
ALTER PUBLICATION supabase_realtime ADD TABLE public.attendance;
