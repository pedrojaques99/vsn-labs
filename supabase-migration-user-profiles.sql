-- ============================================
-- MIGRATION: User Profiles & Anonymous Publishing
-- ============================================

-- 1. Add social media fields to profiles table
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS bio TEXT CHECK (length(bio) <= 500),
  ADD COLUMN IF NOT EXISTS twitter_url TEXT,
  ADD COLUMN IF NOT EXISTS instagram_url TEXT,
  ADD COLUMN IF NOT EXISTS youtube_url TEXT,
  ADD COLUMN IF NOT EXISTS website_url TEXT;

-- 2. Add anonymous publishing flag to mixes table
ALTER TABLE public.mixes
  ADD COLUMN IF NOT EXISTS is_anonymous BOOLEAN DEFAULT false;

-- 3. Create index for better performance on anonymous mixes
CREATE INDEX IF NOT EXISTS idx_mixes_anonymous ON public.mixes(is_anonymous) WHERE is_anonymous = true;

-- 4. Function to get user profile with public mixes count
CREATE OR REPLACE FUNCTION public.get_user_profile(p_user_id UUID)
RETURNS TABLE(
  id UUID,
  name TEXT,
  avatar_url TEXT,
  bio TEXT,
  twitter_url TEXT,
  instagram_url TEXT,
  youtube_url TEXT,
  website_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  public_mixes_count BIGINT,
  total_likes_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.name,
    p.avatar_url,
    p.bio,
    p.twitter_url,
    p.instagram_url,
    p.youtube_url,
    p.website_url,
    p.created_at,
    COUNT(DISTINCT m.id) FILTER (WHERE m.is_public = true AND m.is_anonymous = false) as public_mixes_count,
    COALESCE(SUM(m.likes_count) FILTER (WHERE m.is_public = true AND m.is_anonymous = false), 0) as total_likes_count
  FROM public.profiles p
  LEFT JOIN public.mixes m ON p.id = m.user_id
  WHERE p.id = p_user_id
  GROUP BY p.id, p.name, p.avatar_url, p.bio, p.twitter_url, p.instagram_url, p.youtube_url, p.website_url, p.created_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Function to get user's public mixes (non-anonymous)
CREATE OR REPLACE FUNCTION public.get_user_public_mixes(p_user_id UUID)
RETURNS TABLE(
  id UUID,
  name TEXT,
  description TEXT,
  config JSONB,
  likes_count INTEGER,
  plays_count INTEGER,
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    m.id,
    m.name,
    m.description,
    m.config,
    m.likes_count,
    m.plays_count,
    m.created_at,
    m.updated_at
  FROM public.mixes m
  WHERE m.user_id = p_user_id 
    AND m.is_public = true 
    AND m.is_anonymous = false
  ORDER BY m.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Function to update user profile
CREATE OR REPLACE FUNCTION public.update_user_profile(
  p_name TEXT DEFAULT NULL,
  p_bio TEXT DEFAULT NULL,
  p_twitter_url TEXT DEFAULT NULL,
  p_instagram_url TEXT DEFAULT NULL,
  p_youtube_url TEXT DEFAULT NULL,
  p_website_url TEXT DEFAULT NULL
)
RETURNS void AS $$
BEGIN
  UPDATE public.profiles 
  SET 
    name = COALESCE(p_name, name),
    bio = p_bio,
    twitter_url = p_twitter_url,
    instagram_url = p_instagram_url,
    youtube_url = p_youtube_url,
    website_url = p_website_url,
    updated_at = NOW()
  WHERE id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Update existing mixes to have is_anonymous = false by default
UPDATE public.mixes SET is_anonymous = false WHERE is_anonymous IS NULL;

COMMENT ON COLUMN public.profiles.bio IS 'User bio/description (max 500 characters)';
COMMENT ON COLUMN public.profiles.twitter_url IS 'Twitter/X profile URL';
COMMENT ON COLUMN public.profiles.instagram_url IS 'Instagram profile URL';
COMMENT ON COLUMN public.profiles.youtube_url IS 'YouTube channel URL';
COMMENT ON COLUMN public.profiles.website_url IS 'Personal website URL';
COMMENT ON COLUMN public.mixes.is_anonymous IS 'Whether the mix is published anonymously (hides creator name)';

