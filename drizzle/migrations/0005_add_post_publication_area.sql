ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS publication_area text NOT NULL DEFAULT 'journal';

ALTER TABLE public.posts
  ADD CONSTRAINT posts_publication_area_check
  CHECK (publication_area IN ('journal', 'rmea'));