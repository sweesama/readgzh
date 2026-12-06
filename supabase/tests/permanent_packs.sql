-- Run with the SQL runner as one statement. All temporary changes are rolled back.
-- TEST_RESULT means all assertions passed; any other exception is a test failure.
DO $$
DECLARE
  u uuid; k uuid; r json; b json; expiry timestamptz; n integer;
  hash text := '__permanent_pack_test_' || gen_random_uuid()::text;
BEGIN
  SELECT id INTO u FROM auth.users
  WHERE email LIKE 'agent-test+%@example.com'
    AND id NOT IN (SELECT user_id FROM public.api_keys)
    AND id NOT IN (SELECT user_id FROM public.bonus_grants)
  ORDER BY created_at DESC LIMIT 1;
  IF u IS NULL THEN RAISE EXCEPTION 'Create a dedicated empty test user first'; END IF;
  INSERT INTO public.api_keys(user_id,key_hash,key_prefix,name,tier,daily_limit,is_active)
  VALUES(u,hash,'test','Permanent pack regression','lite',300,true) RETURNING id INTO k;
  -- Rule: new purchases are permanent even if an older payment client sends 30 days.
  INSERT INTO public.bonus_grants(user_id,amount,consumed_amount,source,expires_at)
  VALUES(u,500,0,'credit_pack',now() + interval '30 days') RETURNING expires_at INTO expiry;
  IF expiry <> 'infinity'::timestamptz THEN RAISE EXCEPTION 'Purchased pack was not permanent'; END IF;
  -- Rule: historical packs are migrated, without changing consumption/refund counters.
  SELECT count(*) INTO n FROM public.bonus_grants WHERE source='credit_pack' AND expires_at <> 'infinity'::timestamptz AND consumed_amount < amount;
  IF n <> 0 THEN RAISE EXCEPTION 'Historical unconsumed packs still expire'; END IF;
  -- Rule: expired rewards do not become permanent.
  INSERT INTO public.bonus_grants(user_id,amount,consumed_amount,source,expires_at)
  VALUES(u,60,0,'referral',now() - interval '1 day');
  INSERT INTO public.api_usage(api_key_id,usage_date,request_count) VALUES(k,CURRENT_DATE,300);
  b := public.get_user_balance(u);
  IF (b->>'remaining_credits')::int <> 500 OR (b->>'total_credits')::int <> 800 THEN
    RAISE EXCEPTION 'Balance should contain 300 monthly + 500 purchased, excluding expired 60 reward: %',b;
  END IF;
  IF b->>'bonus_expires_at' IS NOT NULL THEN RAISE EXCEPTION 'Permanent pack must not show an expiry'; END IF;
  -- Rule: reads still cost 3 credits and failures refund those credits.
  r := public.validate_api_key(hash,3);
  IF NOT (r->>'allowed')::boolean OR (r->>'remaining')::int <> 497 THEN RAISE EXCEPTION 'Read must use exactly 3 purchased credits: %',r; END IF;
  PERFORM public.refund_credits(hash,3);
  b := public.get_user_balance(u);
  IF (b->>'remaining_credits')::int <> 500 THEN RAISE EXCEPTION 'Extraction refund must restore 3 credits: %',b; END IF;
  -- Rule: consumed or refunded packs do not become usable again.
  UPDATE public.bonus_grants SET consumed_amount=500 WHERE user_id=u AND source='credit_pack';
  r := public.validate_api_key(hash,3);
  SELECT request_count INTO n FROM public.api_usage WHERE api_key_id=k AND usage_date=CURRENT_DATE;
  IF (r->>'allowed')::boolean OR (r->>'remaining')::int <> 0 OR n <> 300 THEN RAISE EXCEPTION 'Exhausted/revoked pack must block without recording rejected usage: %',r; END IF;
  -- Rule: finite, unexpired rewards keep their original expiry.
  INSERT INTO public.bonus_grants(user_id,amount,source,expires_at)
  VALUES(u,30,'referral_welcome',now() + interval '60 days') RETURNING expires_at INTO expiry;
  b := public.get_user_balance(u);
  IF (b->>'remaining_credits')::int <> 30 OR (b->>'bonus_expires_at')::timestamptz <> expiry THEN RAISE EXCEPTION 'Reward expiry changed: %',b; END IF;
  RAISE EXCEPTION 'TEST_RESULT permanent purchase, historical migration, reward expiry, 3-credit debit/refund, exhausted/refunded rejection: PASS (rolled back)';
END $$;