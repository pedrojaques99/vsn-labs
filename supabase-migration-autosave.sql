-- ============================================
-- MIGRAÇÃO: AUTO-SAVE / DRAFTS TABLE
-- ============================================
-- Execute este SQL no editor SQL do Supabase

-- 1. Criar tabela para drafts/auto-save
CREATE TABLE IF NOT EXISTS public.mix_drafts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  draft_config JSONB NOT NULL,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '7 days'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Índices para performance
CREATE INDEX IF NOT EXISTS idx_mix_drafts_user_id ON public.mix_drafts(user_id);
CREATE INDEX IF NOT EXISTS idx_mix_drafts_expires_at ON public.mix_drafts(expires_at);
CREATE INDEX IF NOT EXISTS idx_mix_drafts_last_updated ON public.mix_drafts(last_updated DESC);

-- 3. RLS Policies
ALTER TABLE public.mix_drafts ENABLE ROW LEVEL SECURITY;

-- Usuários podem ver seus próprios drafts
CREATE POLICY "Users can view own drafts" ON public.mix_drafts
  FOR SELECT USING (auth.uid() = user_id);

-- Usuários podem inserir seus próprios drafts
CREATE POLICY "Users can insert own drafts" ON public.mix_drafts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Usuários podem atualizar seus próprios drafts
CREATE POLICY "Users can update own drafts" ON public.mix_drafts
  FOR UPDATE USING (auth.uid() = user_id);

-- Usuários podem deletar seus próprios drafts
CREATE POLICY "Users can delete own drafts" ON public.mix_drafts
  FOR DELETE USING (auth.uid() = user_id);

-- 4. Função para limpar drafts expirados (executar periodicamente)
CREATE OR REPLACE FUNCTION public.cleanup_expired_drafts()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.mix_drafts 
  WHERE expires_at < NOW();
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Função para obter o draft mais recente do usuário
CREATE OR REPLACE FUNCTION public.get_user_latest_draft()
RETURNS TABLE(
  id UUID,
  draft_config JSONB,
  last_updated TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    md.id,
    md.draft_config,
    md.last_updated
  FROM public.mix_drafts md
  WHERE md.user_id = auth.uid()
    AND md.expires_at > NOW()
  ORDER BY md.last_updated DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Função para salvar/atualizar draft
CREATE OR REPLACE FUNCTION public.save_draft(draft_data JSONB)
RETURNS UUID AS $$
DECLARE
  draft_id UUID;
BEGIN
  -- Tentar atualizar draft existente
  UPDATE public.mix_drafts 
  SET 
    draft_config = draft_data,
    last_updated = NOW(),
    expires_at = NOW() + INTERVAL '7 days'
  WHERE user_id = auth.uid()
  RETURNING id INTO draft_id;
  
  -- Se não existe, criar novo
  IF draft_id IS NULL THEN
    INSERT INTO public.mix_drafts (user_id, draft_config)
    VALUES (auth.uid(), draft_data)
    RETURNING id INTO draft_id;
  END IF;
  
  RETURN draft_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Função para limpar draft do usuário (quando salvar mix oficialmente)
CREATE OR REPLACE FUNCTION public.clear_user_draft()
RETURNS BOOLEAN AS $$
BEGIN
  DELETE FROM public.mix_drafts 
  WHERE user_id = auth.uid();
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 8. Comentários para documentação
COMMENT ON TABLE public.mix_drafts IS 'Tabela para armazenar drafts/auto-save dos mixes dos usuários';
COMMENT ON COLUMN public.mix_drafts.draft_config IS 'Configuração do mix em formato JSON (players, volume, etc.)';
COMMENT ON COLUMN public.mix_drafts.last_updated IS 'Última vez que o draft foi atualizado';
COMMENT ON COLUMN public.mix_drafts.expires_at IS 'Data de expiração do draft (7 dias)';

-- 9. Trigger para atualizar last_updated automaticamente
CREATE OR REPLACE FUNCTION public.update_draft_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.last_updated = NOW();
  NEW.expires_at = NOW() + INTERVAL '7 days';
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_draft_timestamp
  BEFORE UPDATE ON public.mix_drafts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_draft_timestamp();


