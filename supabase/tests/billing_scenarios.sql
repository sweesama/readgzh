-- Billing regression check. Run as a single statement via the SQL runner; it always rolls back
-- and reports results in the raised TEST_RESULT message.
-- Expected: A rem=500 total=800 used=300 | B rem=497 used=303 | C rem=197 used=603 | D allowed=false usage=800 used=800 rem=0
DO $$
DECLARE u uuid; r json; b json; out text := ''; k uuid;
BEGIN
  SELECT id INTO u FROM auth.users WHERE id NOT IN (SELECT user_id FROM api_keys) AND id NOT IN (SELECT user_id FROM bonus_grants) LIMIT 1;
  INSERT INTO api_keys(user_id,key_hash,key_prefix,name,tier,daily_limit,is_active) VALUES (u,'__test_hash__','t','t','lite',300,true) RETURNING id INTO k;
  INSERT INTO bonus_grants(user_id,amount,consumed_amount,source,expires_at) VALUES (u,500,0,'admin',now()+interval '30 days');
  INSERT INTO api_usage(api_key_id,usage_date,request_count) VALUES (k,CURRENT_DATE,297);
  r := validate_api_key('__test_hash__',3); b := get_user_balance(u);
  out := out || format('A allowed=%s rem=%s | total=%s used=%s rem=%s; ', r->>'allowed', r->>'remaining', b->>'total_credits', b->>'used_credits', b->>'remaining_credits');
  r := validate_api_key('__test_hash__',3); b := get_user_balance(u);
  out := out || format('B allowed=%s rem=%s | total=%s used=%s rem=%s; ', r->>'allowed', r->>'remaining', b->>'total_credits', b->>'used_credits', b->>'remaining_credits');
  UPDATE api_usage SET request_count=600 WHERE api_key_id=k; UPDATE bonus_grants SET consumed_amount=300 WHERE user_id=u;
  r := validate_api_key('__test_hash__',3); b := get_user_balance(u);
  out := out || format('C allowed=%s rem=%s | total=%s used=%s rem=%s; ', r->>'allowed', r->>'remaining', b->>'total_credits', b->>'used_credits', b->>'remaining_credits');
  UPDATE api_usage SET request_count=800 WHERE api_key_id=k; UPDATE bonus_grants SET consumed_amount=500 WHERE user_id=u;
  r := validate_api_key('__test_hash__',3); b := get_user_balance(u);
  out := out || format('D allowed=%s rem=%s usage=%s | total=%s used=%s rem=%s', r->>'allowed', r->>'remaining', (SELECT request_count FROM api_usage WHERE api_key_id=k), b->>'total_credits', b->>'used_credits', b->>'remaining_credits');
  RAISE EXCEPTION 'TEST_RESULT %', out;
END $$;
