
-- Create student_results table
CREATE TABLE public.student_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_name TEXT NOT NULL,
  photo_url TEXT,
  session TEXT NOT NULL,
  class TEXT NOT NULL,
  total_obtained_marks NUMERIC NOT NULL DEFAULT 0,
  total_weightage NUMERIC NOT NULL DEFAULT 0,
  percentage NUMERIC GENERATED ALWAYS AS (
    CASE WHEN total_weightage > 0 THEN ROUND((total_obtained_marks / total_weightage) * 100, 2) ELSE 0 END
  ) STORED,
  grade TEXT GENERATED ALWAYS AS (
    CASE
      WHEN total_weightage > 0 AND ROUND((total_obtained_marks / total_weightage) * 100, 2) >= 90 THEN 'A+'
      WHEN total_weightage > 0 AND ROUND((total_obtained_marks / total_weightage) * 100, 2) >= 80 THEN 'A'
      WHEN total_weightage > 0 AND ROUND((total_obtained_marks / total_weightage) * 100, 2) >= 70 THEN 'B+'
      WHEN total_weightage > 0 AND ROUND((total_obtained_marks / total_weightage) * 100, 2) >= 60 THEN 'B'
      WHEN total_weightage > 0 AND ROUND((total_obtained_marks / total_weightage) * 100, 2) >= 50 THEN 'C'
      WHEN total_weightage > 0 AND ROUND((total_obtained_marks / total_weightage) * 100, 2) >= 33 THEN 'D'
      ELSE 'Fail'
    END
  ) STORED,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.student_results ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Anyone can view student results"
  ON public.student_results FOR SELECT
  USING (true);

-- Create storage bucket for student photos
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('student-photos', 'student-photos', true, 5242880);

-- Storage policies
CREATE POLICY "Public read student photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'student-photos');

CREATE POLICY "Authenticated upload student photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'student-photos');

CREATE POLICY "Authenticated update student photos"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'student-photos');

CREATE POLICY "Authenticated delete student photos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'student-photos');
