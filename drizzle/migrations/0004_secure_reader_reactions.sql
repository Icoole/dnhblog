DROP POLICY IF EXISTS "Anyone can add a post reaction" ON public.post_reactions;
DROP POLICY IF EXISTS "Anyone can change a post reaction" ON public.post_reactions;
DROP POLICY IF EXISTS "Anyone can read post reactions" ON public.post_reactions;

REVOKE ALL PRIVILEGES ON TABLE public.post_reactions FROM PUBLIC, anon, authenticated;
GRANT ALL PRIVILEGES ON TABLE public.post_reactions TO service_role;

CREATE OR REPLACE FUNCTION public.get_post_reaction_counts(requested_post_id uuid)
RETURNS TABLE (reaction_type text, reaction_count bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT options.reaction_type,
         count(reactions.id)::bigint AS reaction_count
  FROM public.posts AS post
  CROSS JOIN (VALUES ('inspired'), ('love'), ('insightful'), ('encouraged')) AS options(reaction_type)
  LEFT JOIN public.post_reactions AS reactions
    ON reactions.post_id = post.id
   AND reactions.reaction_type = options.reaction_type
  WHERE post.id = requested_post_id
    AND post.published = true
    AND post.published_at <= now()
  GROUP BY options.reaction_type
  ORDER BY options.reaction_type;
$$;

REVOKE ALL PRIVILEGES ON FUNCTION public.get_post_reaction_counts(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_post_reaction_counts(uuid) TO anon, authenticated, service_role;