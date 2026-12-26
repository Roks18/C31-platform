-- C31 PLATFORM
-- Migration 003 : catalogue de contenus
-- Reconstitution du schema applique dans Supabase le 25/12/2026.

CREATE TABLE IF NOT EXISTS public.guides (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    slug text NOT NULL UNIQUE,
    description text,
    content text NOT NULL DEFAULT '',
    category text,
    difficulty text,
    reading_time integer,
    status text NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published', 'archived')),
    created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.glossary_terms (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    term text NOT NULL,
    slug text NOT NULL UNIQUE,
    definition text NOT NULL,
    category text,
    status text NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published', 'archived'))
);

CREATE TABLE IF NOT EXISTS public.library_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    description text,
    item_type text NOT NULL,
    url text,
    difficulty text,
    status text NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published', 'archived')),
    created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tools (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text,
    url text,
    tool_type text,
    status text NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published', 'archived'))
);

CREATE INDEX IF NOT EXISTS guides_status_idx
    ON public.guides(status);

CREATE INDEX IF NOT EXISTS guides_category_idx
    ON public.guides(category);

ALTER TABLE public.guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.glossary_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tools ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published guides" ON public.guides;
CREATE POLICY "Public read published guides"
    ON public.guides FOR SELECT
    USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage guides" ON public.guides;
CREATE POLICY "Admin manage guides"
    ON public.guides FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Read published glossary" ON public.glossary_terms;
CREATE POLICY "Read published glossary"
    ON public.glossary_terms FOR SELECT
    USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage glossary" ON public.glossary_terms;
CREATE POLICY "Admin manage glossary"
    ON public.glossary_terms FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Read published library" ON public.library_items;
CREATE POLICY "Read published library"
    ON public.library_items FOR SELECT
    USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage library" ON public.library_items;
CREATE POLICY "Admin manage library"
    ON public.library_items FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Read published tools" ON public.tools;
CREATE POLICY "Read published tools"
    ON public.tools FOR SELECT
    USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage tools" ON public.tools;
CREATE POLICY "Admin manage tools"
    ON public.tools FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());
