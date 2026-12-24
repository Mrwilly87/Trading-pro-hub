INSERT INTO subscription_plan
    (plan_code, plan_name, price_ksh, price_usd, duration_days, description, status)
VALUES
    ('signals_only', 'Signals Only', 1300, 10, 30, 'Trading signals membership', 'active'),
    ('forex_bot', 'Forex Bot', 2500, 19, 30, 'Forex bot vault membership', 'active'),
    ('pro_bundle', 'Pro Bundle', 3500, 27, 30, 'Signals and forex bot bundle', 'active'),
    ('mentorship', 'Mentorship Program', 5000, 38, 30, 'Mentorship program', 'active')
ON DUPLICATE KEY UPDATE
    plan_name = VALUES(plan_name),
    price_ksh = VALUES(price_ksh),
    price_usd = VALUES(price_usd),
    duration_days = VALUES(duration_days),
    description = VALUES(description),
    status = VALUES(status);