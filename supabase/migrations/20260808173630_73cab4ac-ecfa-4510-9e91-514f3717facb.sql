update auth.users set email_confirmed_at = now() where email = 'sw.audit11@gmail.com' and email_confirmed_at is null;

do $$
declare
  u uuid;
  cid uuid;
begin
  select id into u from auth.users where email = 'sw.audit11@gmail.com';
  if u is null then return; end if;

  -- income
  select id into cid from public.categories where user_id = u and name = 'Salary';
  insert into public.transactions (user_id, type, amount, category_id, description, date, payment_method) values
    (u,'INCOME',185000,cid,'Monthly salary','2026-07-01','BANK_TRANSFER'),
    (u,'INCOME',185000,cid,'Monthly salary','2026-08-01','BANK_TRANSFER');

  select id into cid from public.categories where user_id = u and name = 'Freelance';
  insert into public.transactions (user_id, type, amount, category_id, description, date, payment_method) values
    (u,'INCOME',24000,cid,'Design retainer','2026-07-12','UPI'),
    (u,'INCOME',18000,cid,'Logo project','2026-08-06','UPI');

  -- rent
  select id into cid from public.categories where user_id = u and name = 'Rent';
  insert into public.transactions (user_id, type, amount, category_id, description, date, payment_method) values
    (u,'EXPENSE',42000,cid,'Flat rent','2026-07-03','BANK_TRANSFER'),
    (u,'EXPENSE',42000,cid,'Flat rent','2026-08-03','BANK_TRANSFER');

  -- groceries
  select id into cid from public.categories where user_id = u and name = 'Groceries';
  insert into public.transactions (user_id, type, amount, category_id, description, date, payment_method) values
    (u,'EXPENSE',3480,cid,'BigBasket weekly','2026-07-05','UPI'),
    (u,'EXPENSE',2910,cid,'Local kirana','2026-07-13','CASH'),
    (u,'EXPENSE',4120,cid,'BigBasket weekly','2026-07-21','UPI'),
    (u,'EXPENSE',3260,cid,'Vegetables and fruit','2026-07-28','CASH'),
    (u,'EXPENSE',3890,cid,'BigBasket weekly','2026-08-04','UPI'),
    (u,'EXPENSE',2450,cid,'Local kirana','2026-08-09','CASH'),
    (u,'EXPENSE',4310,cid,'Monthly stock-up','2026-08-14','CARD');

  -- food
  select id into cid from public.categories where user_id = u and name = 'Food';
  insert into public.transactions (user_id, type, amount, category_id, description, date, payment_method) values
    (u,'EXPENSE',780,cid,'Swiggy dinner','2026-07-07','UPI'),
    (u,'EXPENSE',1240,cid,'Dinner with friends','2026-07-18','CARD'),
    (u,'EXPENSE',560,cid,'Office lunch','2026-07-24','UPI'),
    (u,'EXPENSE',920,cid,'Zomato weekend','2026-08-02','UPI'),
    (u,'EXPENSE',1680,cid,'Birthday dinner','2026-08-08','CARD'),
    (u,'EXPENSE',640,cid,'Cafe breakfast','2026-08-13','UPI');

  -- transport
  select id into cid from public.categories where user_id = u and name = 'Transport';
  insert into public.transactions (user_id, type, amount, category_id, description, date, payment_method) values
    (u,'EXPENSE',2100,cid,'Metro card recharge','2026-07-02','UPI'),
    (u,'EXPENSE',1450,cid,'Ola rides','2026-07-19','UPI'),
    (u,'EXPENSE',2100,cid,'Metro card recharge','2026-08-02','UPI'),
    (u,'EXPENSE',980,cid,'Auto and cabs','2026-08-11','CASH');

  -- utilities
  select id into cid from public.categories where user_id = u and name = 'Utilities';
  insert into public.transactions (user_id, type, amount, category_id, description, date, payment_method) values
    (u,'EXPENSE',3150,cid,'Electricity bill','2026-07-09','UPI'),
    (u,'EXPENSE',1099,cid,'Broadband','2026-07-09','CARD'),
    (u,'EXPENSE',3860,cid,'Electricity bill','2026-08-09','UPI'),
    (u,'EXPENSE',1099,cid,'Broadband','2026-08-09','CARD');

  -- shopping (August outlier)
  select id into cid from public.categories where user_id = u and name = 'Shopping';
  insert into public.transactions (user_id, type, amount, category_id, description, date, payment_method) values
    (u,'EXPENSE',2400,cid,'Kurta and shirts','2026-07-15','CARD'),
    (u,'EXPENSE',38500,cid,'Refrigerator replacement','2026-08-12','CARD'),
    (u,'EXPENSE',1850,cid,'Running shoes','2026-08-15','UPI');

  -- health
  select id into cid from public.categories where user_id = u and name = 'Health';
  insert into public.transactions (user_id, type, amount, category_id, description, date, payment_method) values
    (u,'EXPENSE',1600,cid,'Dentist visit','2026-07-22','CARD'),
    (u,'EXPENSE',890,cid,'Pharmacy','2026-08-07','CASH');

  -- entertainment (July outlier)
  select id into cid from public.categories where user_id = u and name = 'Entertainment';
  insert into public.transactions (user_id, type, amount, category_id, description, date, payment_method) values
    (u,'EXPENSE',22000,cid,'Goa weekend trip','2026-07-26','CARD'),
    (u,'EXPENSE',649,cid,'Streaming subscriptions','2026-07-01','CARD'),
    (u,'EXPENSE',649,cid,'Streaming subscriptions','2026-08-01','CARD'),
    (u,'EXPENSE',1100,cid,'Concert tickets','2026-08-10','UPI');

  -- budgets for August 2026
  insert into public.budgets (user_id, category_id, amount, month, year)
  select u, c.id, b.amt, 8, 2026
  from (values ('Groceries',12000),('Food',5000),('Transport',4000),('Shopping',6000),('Entertainment',3000),('Utilities',5500)) as b(nm, amt)
  join public.categories c on c.user_id = u and c.name = b.nm;
end $$;