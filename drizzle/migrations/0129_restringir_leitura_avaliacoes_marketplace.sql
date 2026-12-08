DROP POLICY IF EXISTS "Anyone can read ratings" ON public.marketplace_ratings;
CREATE POLICY "Users read own ratings or admins all" ON public.marketplace_ratings FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::public.app_role));