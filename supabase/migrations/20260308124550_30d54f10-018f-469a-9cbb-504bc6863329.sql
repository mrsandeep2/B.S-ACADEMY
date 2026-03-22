
DROP POLICY IF EXISTS "Anyone can view active notices" ON public.notices;
CREATE POLICY "Anyone can view active notices"
  ON public.notices
  FOR SELECT
  USING (true);
