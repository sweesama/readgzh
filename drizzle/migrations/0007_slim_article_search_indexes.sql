CREATE OR REPLACE FUNCTION public.search_public_articles(p_query text, p_limit integer DEFAULT 5)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_q text := btrim(COALESCE(p_query, ''));
  v_limit integer := LEAST(GREATEST(COALESCE(p_limit, 5), 1), 20);
  v_pattern text;
  v_result jsonb;
BEGIN
  IF v_q = '' THEN
    RETURN jsonb_build_object('articles', '[]'::jsonb);
  END IF;

  -- Title-only search: the content trigram index was ~600 MB and made every
  -- article insert slow. Escape LIKE wildcards so the keyword is literal.
  v_pattern := '%' || replace(replace(replace(v_q, '\', '\\'), '%', '\%'), '_', '\_') || '%';

  WITH paged AS (
    SELECT title, author, publish_time, slug, source_url, view_count, created_at
      FROM public.articles
     WHERE title ILIKE v_pattern
     ORDER BY created_at DESC
     LIMIT v_limit
  )
  SELECT jsonb_build_object(
    'articles', COALESCE((SELECT jsonb_agg(to_jsonb(paged)) FROM paged), '[]'::jsonb)
  ) INTO v_result;

  RETURN v_result;
END;
$function$;

DROP INDEX IF EXISTS public.articles_content_trgm_idx;
DROP INDEX IF EXISTS public.idx_articles_slug;

CREATE INDEX IF NOT EXISTS articles_author_trgm_idx ON public.articles USING gin (author gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_articles_author_publish_time ON public.articles USING btree (author, publish_time);