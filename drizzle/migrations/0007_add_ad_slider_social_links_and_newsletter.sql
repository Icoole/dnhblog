ALTER TABLE public.header_advertisement DROP CONSTRAINT header_advertisement_id_check;
ALTER TABLE public.header_advertisement ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();

CREATE TABLE public.site_settings (
  id text PRIMARY KEY DEFAULT 'main' CHECK (id = 'main'),
  advertisement_visible boolean NOT NULL DEFAULT true,
  youtube_url text CHECK (youtube_url IS NULL OR youtube_url ~ '^https://[^[:space:]]+$'),
  instagram_url text CHECK (instagram_url IS NULL OR instagram_url ~ '^https://[^[:space:]]+$'),
  facebook_url text CHECK (facebook_url IS NULL OR facebook_url ~ '^https://[^[:space:]]+$'),
  x_url text CHECK (x_url IS NULL OR x_url ~ '^https://[^[:space:]]+$'),
  linkedin_url text CHECK (linkedin_url IS NULL OR linkedin_url ~ '^https://[^[:space:]]+$')
);
GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT, UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read site settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins update site settings" ON public.site_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
INSERT INTO public.site_settings (id) VALUES ('main');

CREATE TABLE public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL CHECK (email = lower(trim(email)) AND char_length(email) BETWEEN 3 AND 254 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX newsletter_subscribers_email_lower_idx ON public.newsletter_subscribers (lower(email));
GRANT INSERT ON public.newsletter_subscribers TO anon, authenticated;
GRANT SELECT, DELETE ON public.newsletter_subscribers TO authenticated;
GRANT ALL ON public.newsletter_subscribers TO service_role;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can subscribe to the newsletter" ON public.newsletter_subscribers FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins read newsletter subscribers" ON public.newsletter_subscribers FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins delete newsletter subscribers" ON public.newsletter_subscribers FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));