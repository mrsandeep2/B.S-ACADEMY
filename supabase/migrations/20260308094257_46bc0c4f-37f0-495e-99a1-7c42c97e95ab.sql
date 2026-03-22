
-- Admins table
CREATE TABLE public.admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage admins table" ON public.admins
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can view own record" ON public.admins
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Students table
CREATE TABLE public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  admission_no TEXT,
  full_name TEXT NOT NULL DEFAULT '',
  father_name TEXT DEFAULT '',
  mother_name TEXT DEFAULT '',
  dob DATE,
  gender TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  class TEXT DEFAULT '',
  section TEXT DEFAULT '',
  academic_year TEXT DEFAULT '',
  address TEXT DEFAULT '',
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage students table" ON public.students
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Students can view own record" ON public.students
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Teachers/Faculty table
CREATE TABLE public.teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT,
  subject TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage teachers table" ON public.teachers
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Teachers can view own record" ON public.teachers
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Seed admins from existing data
INSERT INTO public.admins (user_id, email, full_name)
SELECT p.user_id, p.email, p.full_name
FROM public.profiles p
JOIN public.user_roles ur ON ur.user_id = p.user_id
WHERE ur.role = 'admin'
ON CONFLICT (user_id) DO NOTHING;

-- Seed students from existing data
INSERT INTO public.students (user_id, admission_no, full_name, father_name, mother_name, dob, gender, phone, class, section, academic_year, address, email)
SELECT p.user_id, p.admission_no, p.full_name, p.father_name, p.mother_name, p.dob, p.gender, p.phone, p.class, p.section, p.academic_year, p.address, p.email
FROM public.profiles p
JOIN public.user_roles ur ON ur.user_id = p.user_id
WHERE ur.role = 'student'
ON CONFLICT (user_id) DO NOTHING;

-- Seed teachers from existing data
INSERT INTO public.teachers (user_id, full_name, email, phone)
SELECT p.user_id, p.full_name, p.email, p.phone
FROM public.profiles p
JOIN public.user_roles ur ON ur.user_id = p.user_id
WHERE ur.role = 'teacher'
ON CONFLICT (user_id) DO NOTHING;
