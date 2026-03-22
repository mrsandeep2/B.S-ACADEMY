
-- Completed Students table
CREATE TABLE public.completed_students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admission_no text NOT NULL,
  full_name text NOT NULL DEFAULT '',
  father_name text DEFAULT '',
  mother_name text DEFAULT '',
  final_class text NOT NULL,
  section text DEFAULT '',
  completion_year text NOT NULL,
  academic_year text DEFAULT '',
  phone text DEFAULT '',
  address text DEFAULT '',
  gender text DEFAULT '',
  dob date,
  photo_url text,
  notes text DEFAULT '',
  original_student_id uuid,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.completed_students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage completed students"
  ON public.completed_students FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can search completed students"
  ON public.completed_students FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Left Students table
CREATE TABLE public.left_students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admission_no text NOT NULL,
  full_name text NOT NULL DEFAULT '',
  father_name text DEFAULT '',
  mother_name text DEFAULT '',
  last_class text NOT NULL,
  section text DEFAULT '',
  academic_year text DEFAULT '',
  phone text DEFAULT '',
  address text DEFAULT '',
  gender text DEFAULT '',
  dob date,
  photo_url text,
  reason text DEFAULT '',
  left_date date DEFAULT CURRENT_DATE,
  original_student_id uuid,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.left_students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage left students"
  ON public.left_students FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
