-- ============================================
-- MIGRAÇÃO: ADICIONAR CAMPO SLUG À TABELA MIXES
-- ============================================
-- Execute este SQL no editor SQL do Supabase

-- 1. Adicionar coluna slug à tabela mixes
ALTER TABLE public.mixes 
ADD COLUMN IF NOT EXISTS slug TEXT;

-- 2. Criar índice único para slug (para performance e unicidade)
CREATE UNIQUE INDEX IF NOT EXISTS idx_mixes_slug_unique 
ON public.mixes(slug) 
WHERE slug IS NOT NULL;

-- 3. Criar índice para busca rápida por slug
CREATE INDEX IF NOT EXISTS idx_mixes_slug 
ON public.mixes(slug) 
WHERE slug IS NOT NULL;

-- 4. Função para gerar slug a partir do nome
CREATE OR REPLACE FUNCTION public.generate_slug(input_text TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN lower(
    regexp_replace(
      regexp_replace(
        regexp_replace(
          trim(input_text),
          '[^a-zA-Z0-9\s-]', '', 'g'
        ),
        '\s+', '-', 'g'
      ),
      '-+', '-', 'g'
    )
  );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- 5. Função para gerar slug único
CREATE OR REPLACE FUNCTION public.generate_unique_slug(base_slug TEXT)
RETURNS TEXT AS $$
DECLARE
  final_slug TEXT := base_slug;
  counter INTEGER := 1;
BEGIN
  -- Verificar se o slug base já existe
  WHILE EXISTS (SELECT 1 FROM public.mixes WHERE slug = final_slug) LOOP
    final_slug := base_slug || '-' || counter;
    counter := counter + 1;
  END LOOP;
  
  RETURN final_slug;
END;
$$ LANGUAGE plpgsql;

-- 6. Migrar mixes existentes (gerar slugs para mixes sem slug)
DO $$
DECLARE
  mix_record RECORD;
  generated_slug TEXT;
BEGIN
  -- Para cada mix sem slug, gerar um slug único
  FOR mix_record IN 
    SELECT id, name FROM public.mixes WHERE slug IS NULL
  LOOP
    -- Gerar slug base
    generated_slug := public.generate_slug(mix_record.name);
    
    -- Garantir que seja único
    generated_slug := public.generate_unique_slug(generated_slug);
    
    -- Atualizar o mix com o slug gerado
    UPDATE public.mixes 
    SET slug = generated_slug 
    WHERE id = mix_record.id;
  END LOOP;
END $$;

-- 7. Trigger para gerar slug automaticamente ao inserir novo mix
CREATE OR REPLACE FUNCTION public.handle_new_mix()
RETURNS TRIGGER AS $$
BEGIN
  -- Se slug não foi fornecido, gerar automaticamente
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    NEW.slug := public.generate_unique_slug(public.generate_slug(NEW.name));
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_mix_insert
  BEFORE INSERT ON public.mixes
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_mix();

-- 8. Trigger para atualizar slug quando nome muda
CREATE OR REPLACE FUNCTION public.handle_mix_name_update()
RETURNS TRIGGER AS $$
BEGIN
  -- Se o nome mudou, atualizar o slug também
  IF OLD.name != NEW.name THEN
    NEW.slug := public.generate_unique_slug(public.generate_slug(NEW.name));
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_mix_name_update
  BEFORE UPDATE ON public.mixes
  FOR EACH ROW EXECUTE FUNCTION public.handle_mix_name_update();

-- 9. Política RLS para permitir busca pública por slug
CREATE POLICY "Allow public read access by slug" ON public.mixes
  FOR SELECT USING (is_public = true);

-- 10. Função RPC para buscar mix por slug (otimizada)
CREATE OR REPLACE FUNCTION public.get_mix_by_slug(slug_param TEXT)
RETURNS TABLE(
  id UUID,
  user_id UUID,
  name TEXT,
  slug TEXT,
  description TEXT,
  config JSONB,
  is_public BOOLEAN,
  likes_count INTEGER,
  plays_count INTEGER,
  icon TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE,
  profiles JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    m.id,
    m.user_id,
    m.name,
    m.slug,
    m.description,
    m.config,
    m.is_public,
    m.likes_count,
    m.plays_count,
    m.icon,
    m.created_at,
    m.updated_at,
    jsonb_build_object('name', p.name) as profiles
  FROM public.mixes m
  LEFT JOIN public.profiles p ON m.user_id = p.id
  WHERE m.slug = slug_param AND m.is_public = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
