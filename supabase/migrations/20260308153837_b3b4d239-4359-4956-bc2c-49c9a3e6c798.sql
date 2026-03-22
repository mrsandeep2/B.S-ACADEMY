
-- 1. Exams table
CREATE TABLE public.exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  class text NOT NULL,
  academic_year text NOT NULL,
  start_date date,
  end_date date,
  is_published boolean NOT NULL DEFAULT false,
  published_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage exams" ON public.exams FOR ALL
  TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Teachers can view exams" ON public.exams FOR SELECT
  TO authenticated USING (public.has_role(auth.uid(), 'teacher'));

CREATE POLICY "Students can view published exams" ON public.exams FOR SELECT
  TO authenticated USING (is_published = true AND public.has_role(auth.uid(), 'student'));

-- 2. Exam subjects table
CREATE TABLE public.exam_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  subject_name text NOT NULL,
  max_marks numeric NOT NULL DEFAULT 100,
  passing_marks numeric NOT NULL DEFAULT 33,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.exam_subjects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage exam subjects" ON public.exam_subjects FOR ALL
  TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Teachers can view exam subjects" ON public.exam_subjects FOR SELECT
  TO authenticated USING (public.has_role(auth.uid(), 'teacher'));

CREATE POLICY "Students can view exam subjects of published exams" ON public.exam_subjects FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM public.exams WHERE exams.id = exam_subjects.exam_id AND exams.is_published = true)
    AND public.has_role(auth.uid(), 'student')
  );

-- 3. Exam marks table
CREATE TABLE public.exam_marks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  exam_subject_id uuid NOT NULL REFERENCES public.exam_subjects(id) ON DELETE CASCADE,
  student_admission_no text NOT NULL,
  marks_obtained numeric NOT NULL DEFAULT 0,
  entered_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(exam_subject_id, student_admission_no)
);

ALTER TABLE public.exam_marks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage exam marks" ON public.exam_marks FOR ALL
  TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Teachers can insert marks" ON public.exam_marks FOR INSERT
  TO authenticated WITH CHECK (public.has_role(auth.uid(), 'teacher') AND entered_by = auth.uid());

CREATE POLICY "Teachers can view marks they entered" ON public.exam_marks FOR SELECT
  TO authenticated USING (public.has_role(auth.uid(), 'teacher') AND entered_by = auth.uid());

CREATE POLICY "Students can view own marks of published exams" ON public.exam_marks FOR SELECT
  TO authenticated USING (
    public.has_role(auth.uid(), 'student')
    AND student_admission_no IN (SELECT admission_no FROM public.students WHERE user_id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.exams WHERE exams.id = exam_marks.exam_id AND exams.is_published = true)
  );
