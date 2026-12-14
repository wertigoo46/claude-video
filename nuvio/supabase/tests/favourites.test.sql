-- Tests for favourite foods. Run with scripts/test-db.sh.
\set ON_ERROR_STOP on
\set QUIET on
\o /dev/null

create schema tests;
grant usage on schema tests to anon, authenticated, service_role;
create function tests.ok(condition boolean, label text) returns void language plpgsql as $$
begin
  if condition is distinct from true then raise exception 'FAIL: %', label; end if;
  raise notice 'ok - %', label;
end;
$$;
create function tests.rejects(stmt text, label text) returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'FAIL (statement was allowed): %', label;
exception
  when insufficient_privilege or check_violation or unique_violation or foreign_key_violation then
    raise notice 'ok - %', label;
end;
$$;
create function tests.as_user(uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid)::text, false);
$$;
grant execute on all functions in schema tests to anon, authenticated, service_role;

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'aina@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'ben@example.com');
create table tests.ids (key text primary key, id uuid);
insert into tests.ids select 'builtin', id from public.foods where owner_id is null order by name limit 1;
insert into tests.ids select 'builtin2', id from public.foods where owner_id is null order by name offset 1 limit 1;
insert into public.foods (id, owner_id, name, serving_label, serving_grams, calories, protein_g, carbs_g, fat_g, source) values
  ('eeeeeeee-0000-0000-0000-00000000000a', '11111111-1111-1111-1111-111111111111', 'Aina''s granola', '1 bowl', 60, 270, 7, 36, 11, 'user'),
  ('eeeeeeee-0000-0000-0000-00000000000b', '22222222-2222-2222-2222-222222222222', 'Ben''s shake', '1 glass', 300, 320, 30, 30, 8, 'user');
grant select on tests.ids to authenticated;

-- Aina
set role authenticated;
select tests.as_user('11111111-1111-1111-1111-111111111111');
insert into public.favourite_foods (user_id, food_id) select '11111111-1111-1111-1111-111111111111', id from tests.ids where key = 'builtin';
insert into public.favourite_foods (user_id, food_id) values ('11111111-1111-1111-1111-111111111111', 'eeeeeeee-0000-0000-0000-00000000000a');
select tests.ok((select count(*) = 2 from public.favourite_foods), 'Aina can favourite a built-in food and her own food');
select tests.rejects($$insert into public.favourite_foods (user_id, food_id)
                       select '11111111-1111-1111-1111-111111111111', id from tests.ids where key = 'builtin'$$,
                     'the same food cannot be favourited twice');
select tests.rejects($$insert into public.favourite_foods (user_id, food_id)
                       values ('11111111-1111-1111-1111-111111111111', 'eeeeeeee-0000-0000-0000-00000000000b')$$,
                     'Aina cannot favourite another user''s private food');
select tests.rejects($$insert into public.favourite_foods (user_id, food_id)
                       select '22222222-2222-2222-2222-222222222222', id from tests.ids where key = 'builtin2'$$,
                     'Aina cannot add favourites for someone else');
select tests.rejects($$update public.favourite_foods set created_at = now()$$, 'favourites cannot be edited');

-- Ben
select tests.as_user('22222222-2222-2222-2222-222222222222');
select tests.ok((select count(*) = 0 from public.favourite_foods), 'Ben sees none of Aina''s favourites');
delete from public.favourite_foods;
insert into public.favourite_foods (user_id, food_id) select '22222222-2222-2222-2222-222222222222', id from tests.ids where key = 'builtin';
select tests.ok((select count(*) = 1 from public.favourite_foods), 'Ben can favourite the same built-in food');

-- Aina again: Ben's delete did not touch her rows; she can remove her own
select tests.as_user('11111111-1111-1111-1111-111111111111');
select tests.ok((select count(*) = 2 from public.favourite_foods), 'another user cannot remove Aina''s favourites');
delete from public.favourite_foods where food_id = (select id from tests.ids where key = 'builtin');
select tests.ok((select count(*) = 1 from public.favourite_foods), 'Aina can remove a favourite');
delete from public.foods where id = 'eeeeeeee-0000-0000-0000-00000000000a';
select tests.ok((select count(*) = 0 from public.favourite_foods), 'deleting her own food removes it from her favourites');

-- Favourites are a Free feature: no Premium needed (Aina is Free)
select tests.ok(public.has_premium() = false, 'favourites above were added by a Free account');

set role anon;
select tests.rejects('select count(*) from public.favourite_foods', 'signed-out visitors cannot read favourites');

\echo 'All favourite tests passed.'
