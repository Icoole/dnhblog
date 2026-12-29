CREATE TABLE public.header_advertisement (
 id text PRIMARY KEY DEFAULT 'main' CHECK (id = 'main'),
 title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 120),
 message text NOT NULL DEFAULT '' CHECK (char_length(message) <= 300),
 image_url text CHECK (image_url IS NULL OR image_url ~ '^https://[^[:space:]]+$'),
 target_url text NOT NULL CHECK (target_url ~ '^https?://[^[:space:]]+$'),
 active boolean NOT NULL DEFAULT false
);
GRANT SELECT ON public.header_advertisement TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.header_advertisement TO authenticated;
GRANT ALL ON public.header_advertisement TO service_role;
ALTER TABLE public.header_advertisement ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Readers see active advertisement" ON public.header_advertisement FOR SELECT TO anon, authenticated USING (active = true);
CREATE POLICY "Admins manage advertisement" ON public.header_advertisement FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));