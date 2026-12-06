CREATE OR REPLACE FUNCTION public.normalize_purchased_pack_expiry()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.source = 'credit_pack' THEN NEW.expires_at := 'infinity'::timestamptz; END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.normalize_purchased_pack_expiry() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.normalize_purchased_pack_expiry() TO service_role;
CREATE TRIGGER purchased_pack_permanent_before_insert BEFORE INSERT ON public.bonus_grants FOR EACH ROW EXECUTE FUNCTION public.normalize_purchased_pack_expiry();
UPDATE public.bonus_grants SET expires_at = 'infinity'::timestamptz WHERE source = 'credit_pack';
COMMENT ON FUNCTION public.normalize_purchased_pack_expiry() IS 'Purchased packs never expire, including grants from older payment clients. Rewards retain finite expiry; refunds retain consumed_amount revocation.';
CREATE OR REPLACE FUNCTION public.get_user_balance(p_user_id uuid)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO public AS $function$
DECLARE
  v_claimed INTEGER; v_used INTEGER; v_today DATE := CURRENT_DATE;
  v_has_claimed BOOLEAN; v_is_paid BOOLEAN; v_tier TEXT;
  v_daily_limit INTEGER; v_bonus INTEGER; v_bonus_total INTEGER; v_bonus_consumed INTEGER;
  v_bonus_expires_at TIMESTAMPTZ; v_base_left INTEGER; v_base_used INTEGER;
BEGIN
  SELECT COALESCE(MAX(tier), 'free'), COALESCE(MAX(daily_limit), 30) INTO v_tier, v_daily_limit
  FROM public.api_keys WHERE user_id = p_user_id AND is_active = true;
  SELECT COALESCE(SUM(amount - consumed_amount) FILTER (WHERE consumed_amount < amount), 0),
         COALESCE(SUM(amount), 0), COALESCE(SUM(consumed_amount), 0),
         MIN(expires_at) FILTER (WHERE amount > consumed_amount AND expires_at <> 'infinity'::timestamptz)
  INTO v_bonus, v_bonus_total, v_bonus_consumed, v_bonus_expires_at
  FROM public.bonus_grants WHERE user_id = p_user_id AND expires_at > now();
  v_is_paid := v_tier IN ('lite','pro','pro_lifetime');
  IF v_is_paid THEN
    v_claimed := v_daily_limit; v_has_claimed := true;
    SELECT COALESCE(SUM(au.request_count), 0) INTO v_used
    FROM public.api_usage au JOIN public.api_keys ak ON ak.id = au.api_key_id
    WHERE ak.user_id = p_user_id AND au.usage_date >= public.paid_window_start(p_user_id);
  ELSE
    SELECT COALESCE(SUM(credits_claimed), 0) INTO v_claimed
    FROM public.daily_credits WHERE user_id = p_user_id AND claim_date = v_today;
    v_has_claimed := v_claimed > 0;
    SELECT COALESCE(SUM(au.request_count), 0) INTO v_used
    FROM public.api_usage au JOIN public.api_keys ak ON ak.id = au.api_key_id
    WHERE ak.user_id = p_user_id AND au.usage_date = v_today;
  END IF;
  v_base_used := LEAST(v_used, v_claimed);
  v_base_left := v_claimed - v_base_used;
  RETURN json_build_object(
    'claimed_today', v_has_claimed,
    'total_credits', v_claimed + v_bonus_total,
    'used_credits', v_base_used + v_bonus_consumed,
    'remaining_credits', v_base_left + v_bonus,
    'is_pro', v_is_paid, 'daily_limit', v_daily_limit,
    'bonus_credits', v_bonus, 'bonus_expires_at', v_bonus_expires_at, 'tier', v_tier);
END;
$function$;