CREATE OR REPLACE FUNCTION public.get_user_balance(p_user_id uuid)
 RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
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
         MIN(expires_at) FILTER (WHERE amount > consumed_amount)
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

CREATE OR REPLACE FUNCTION public.validate_api_key(p_key_hash text, p_credit_cost integer DEFAULT 1)
 RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_key RECORD; v_pre INTEGER; v_account_limit INTEGER; v_bonus INTEGER;
  v_base_left INTEGER; v_need INTEGER; v_allowed BOOLEAN; v_to_consume INTEGER;
  v_grant RECORD; v_remaining INTEGER; v_is_paid BOOLEAN;
BEGIN
  SELECT * INTO v_key FROM public.api_keys WHERE key_hash = p_key_hash AND is_active = true;
  IF NOT FOUND THEN RETURN json_build_object('valid', false, 'error', 'Invalid API key'); END IF;
  v_is_paid := v_key.tier IN ('lite','pro','pro_lifetime');
  SELECT COALESCE(MAX(daily_limit), v_key.daily_limit) INTO v_account_limit
  FROM public.api_keys WHERE user_id = v_key.user_id AND is_active = true;
  SELECT COALESCE(SUM(amount - consumed_amount), 0) INTO v_bonus FROM public.bonus_grants
  WHERE user_id = v_key.user_id AND expires_at > now() AND consumed_amount < amount;

  IF v_is_paid THEN
    SELECT COALESCE(SUM(au.request_count), 0) INTO v_pre
    FROM public.api_usage au JOIN public.api_keys ak ON ak.id = au.api_key_id
    WHERE ak.user_id = v_key.user_id AND ak.is_active = true
      AND au.usage_date >= public.paid_window_start(v_key.user_id);
  ELSE
    SELECT COALESCE(SUM(au.request_count), 0) INTO v_pre
    FROM public.api_usage au JOIN public.api_keys ak ON ak.id = au.api_key_id
    WHERE ak.user_id = v_key.user_id AND ak.is_active = true AND au.usage_date = CURRENT_DATE;
  END IF;

  v_base_left := GREATEST(0, v_account_limit - v_pre);
  v_need := GREATEST(0, p_credit_cost - v_base_left);
  v_allowed := v_need <= v_bonus;

  UPDATE public.api_keys SET last_used_at = now() WHERE id = v_key.id;

  IF v_allowed AND p_credit_cost > 0 THEN
    INSERT INTO public.api_usage (api_key_id, usage_date, request_count)
    VALUES (v_key.id, CURRENT_DATE, p_credit_cost)
    ON CONFLICT (api_key_id, usage_date)
    DO UPDATE SET request_count = api_usage.request_count + p_credit_cost, updated_at = now();
  END IF;

  IF v_allowed AND v_need > 0 THEN
    v_to_consume := v_need;
    FOR v_grant IN SELECT id, amount, consumed_amount FROM public.bonus_grants
      WHERE user_id = v_key.user_id AND expires_at > now() AND consumed_amount < amount
      ORDER BY expires_at ASC FOR UPDATE
    LOOP
      EXIT WHEN v_to_consume <= 0;
      v_remaining := v_grant.amount - v_grant.consumed_amount;
      IF v_remaining >= v_to_consume THEN
        UPDATE public.bonus_grants SET consumed_amount = consumed_amount + v_to_consume WHERE id = v_grant.id;
        v_to_consume := 0;
      ELSE
        UPDATE public.bonus_grants SET consumed_amount = amount WHERE id = v_grant.id;
        v_to_consume := v_to_consume - v_remaining;
      END IF;
    END LOOP;
  END IF;

  RETURN json_build_object(
    'valid', true, 'allowed', v_allowed, 'user_id', v_key.user_id, 'tier', v_key.tier,
    'current', CASE WHEN v_allowed THEN v_pre + p_credit_cost ELSE v_pre END,
    'limit', v_account_limit + v_bonus,
    'remaining', CASE WHEN v_allowed THEN GREATEST(0, v_base_left - p_credit_cost) + (v_bonus - v_need)
                      ELSE v_base_left + v_bonus END,
    'credit_cost', p_credit_cost,
    'bonus_credits', CASE WHEN v_allowed THEN v_bonus - v_need ELSE v_bonus END);
END;
$function$;