
-- Allow admins to manage gallery_items
CREATE POLICY "Admins can manage gallery items"
ON public.gallery_items
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
