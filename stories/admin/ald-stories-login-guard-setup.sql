-- Stories 9.91.62 Admin login guard (Tanvir: wrong password bar bar
-- try korle block, Admin chaile khule dewa hobe). Run ONCE in Stories
-- Supabase fvwruafwbvocowxyyjqw ONLY. NEVER newspaper. Safe re-run.
-- Method copied from News guard, data/Admin fully separate.
-- 10 wrong tries -> device/IP BLOCKED until owner unblocks in
-- Stories Admin > Security. Trusted device/IP (successful login
-- before) never auto-blocked, so owner typos cannot lock him out.
-- Raw IP/password tried NEVER stored; only SHA-256 hashes.
-- Emergency (SQL Editor): update public.stories_login_devices
--   set blocked=false,fail_count=0; update public.stories_ip_guard
--   set blocked=false,fail_count=0;
create extension if not exists pgcrypto with schema extensions;
create table if not exists public.stories_login_devices(
 device_hash text primary key check(device_hash~'^[0-9a-f]{64}$'),
 ip_hash text,user_agent text check(user_agent is null or char_length(user_agent)<=300),
 country text check(country is null or country~'^[A-Za-z]{2}$'),
 fail_count int not null default 0,total_fails int not null default 0,
 blocked boolean not null default false,trusted boolean not null default false,
 first_seen timestamptz not null default now(),last_seen timestamptz not null default now(),
 last_fail timestamptz,blocked_at timestamptz,last_success timestamptz);
alter table public.stories_login_devices enable row level security;
revoke all on public.stories_login_devices from public,anon,authenticated;
create table if not exists public.stories_ip_guard(
 ip_hash text primary key,fail_count int not null default 0,
 total_fails int not null default 0,blocked boolean not null default false,
 trusted boolean not null default false,
 first_seen timestamptz not null default now(),last_seen timestamptz not null default now(),
 last_fail timestamptz,blocked_at timestamptz,last_success timestamptz);
alter table public.stories_ip_guard enable row level security;
revoke all on public.stories_ip_guard from public,anon,authenticated;

create or replace function public.ald_stories_req_ip_hash()
returns text language plpgsql stable security definer
set search_path=public,extensions as $$
declare h jsonb;ip text;begin
 begin h:=current_setting('request.headers',true)::jsonb;
 exception when others then h:=null;end;
 if h is null then return null;end if;
 ip:=trim(coalesce(coalesce(h->>'cf-connecting-ip',h->>'x-real-ip',
   split_part(coalesce(h->>'x-forwarded-for',''),',',1)),''));
 if ip='' then return null;end if;
 return encode(digest('ald-stories-ip:'||ip,'sha256'),'hex');
end $$;
revoke all on function public.ald_stories_req_ip_hash() from public,anon,authenticated;

create or replace function public.ald_stories_guard_blocked(p_device text)
returns boolean language plpgsql stable security definer
set search_path=public,extensions as $$
declare ih text:=public.ald_stories_req_ip_hash();begin
 if p_device is not null and exists(select 1 from public.stories_login_devices
   where device_hash=p_device and blocked and not trusted) then return true;end if;
 if ih is not null and exists(select 1 from public.stories_ip_guard
   where ip_hash=ih and blocked and not trusted) then
  if p_device is not null and exists(select 1 from public.stories_login_devices
    where device_hash=p_device and trusted) then return false;end if;
  return true;end if;
 return false;
end $$;
revoke all on function public.ald_stories_guard_blocked(text) from public,anon,authenticated;

create or replace function public.ald_stories_guard_fail(p_device text,p_ua text,p_country text,p_count_ip boolean default true)
returns boolean language plpgsql security definer
set search_path=public,extensions as $$
declare ih text:=public.ald_stories_req_ip_hash();db boolean:=false;begin
 if p_device is not null and exists(select 1 from public.stories_login_devices
   where device_hash=p_device and trusted) then return false;end if;
 if ih is not null and exists(select 1 from public.stories_ip_guard
   where ip_hash=ih and trusted) then return false;end if;
 if ih is not null and coalesce(p_count_ip,true) then
  insert into public.stories_ip_guard(ip_hash,fail_count,total_fails,last_fail)
  values(ih,1,1,now()) on conflict(ip_hash) do update set
   fail_count=public.stories_ip_guard.fail_count+1,
   total_fails=public.stories_ip_guard.total_fails+1,last_seen=now(),last_fail=now(),
   blocked=public.stories_ip_guard.blocked or
     (not public.stories_ip_guard.trusted and public.stories_ip_guard.fail_count+1>=10),
   blocked_at=case when not public.stories_ip_guard.trusted
     and public.stories_ip_guard.fail_count+1>=10
     and public.stories_ip_guard.blocked_at is null then now()
     else public.stories_ip_guard.blocked_at end;
 end if;
 if p_device is not null and p_device~'^[0-9a-f]{64}$' then
  insert into public.stories_login_devices(device_hash,ip_hash,user_agent,country,fail_count,total_fails,last_fail)
  values(p_device,ih,left(nullif(trim(coalesce(p_ua,'')),''),300),
    upper(nullif(trim(coalesce(p_country,'')),'')) ,1,1,now())
  on conflict(device_hash) do update set
   ip_hash=coalesce(excluded.ip_hash,public.stories_login_devices.ip_hash),
   user_agent=coalesce(excluded.user_agent,public.stories_login_devices.user_agent),
   country=coalesce(excluded.country,public.stories_login_devices.country),
   fail_count=public.stories_login_devices.fail_count+1,
   total_fails=public.stories_login_devices.total_fails+1,last_seen=now(),last_fail=now(),
   blocked=public.stories_login_devices.blocked or
     (not public.stories_login_devices.trusted and public.stories_login_devices.fail_count+1>=10),
   blocked_at=case when not public.stories_login_devices.trusted
     and public.stories_login_devices.fail_count+1>=10
     and public.stories_login_devices.blocked_at is null then now()
     else public.stories_login_devices.blocked_at end
  returning blocked into db;
 end if;
 return coalesce(db,false) or public.ald_stories_guard_blocked(p_device);
end $$;
revoke all on function public.ald_stories_guard_fail(text,text,text,boolean) from public,anon,authenticated;

create or replace function public.ald_stories_guard_success(p_device text,p_ua text,p_country text)
returns void language plpgsql security definer
set search_path=public,extensions as $$
declare ih text:=public.ald_stories_req_ip_hash();begin
 if ih is not null and coalesce(p_count_ip,true) then
  insert into public.stories_ip_guard(ip_hash,trusted,last_success) values(ih,true,now())
  on conflict(ip_hash) do update set trusted=true,blocked=false,blocked_at=null,
   fail_count=0,last_seen=now(),last_success=now();
 end if;
 if p_device is not null and p_device~'^[0-9a-f]{64}$' then
  insert into public.stories_login_devices(device_hash,ip_hash,user_agent,country,trusted,last_success)
  values(p_device,ih,left(nullif(trim(coalesce(p_ua,'')),''),300),
    upper(nullif(trim(coalesce(p_country,'')),'')) ,true,now())
  on conflict(device_hash) do update set
   ip_hash=coalesce(excluded.ip_hash,public.stories_login_devices.ip_hash),
   user_agent=coalesce(excluded.user_agent,public.stories_login_devices.user_agent),
   country=coalesce(excluded.country,public.stories_login_devices.country),
   trusted=true,blocked=false,blocked_at=null,fail_count=0,
   last_seen=now(),last_success=now();
 end if;
end $$;
revoke all on function public.ald_stories_guard_success(text,text,text) from public,anon,authenticated;

-- Raw owner check (unblock recovery from a blocked IP, correct pw only)
create or replace function public.ald_stories_check_admin_raw(p_password text)
returns boolean language plpgsql security definer
set search_path=public,extensions as $$
declare ok boolean;begin
 select (password_hash is not null and
   password_hash=crypt(coalesce(p_password,''),password_hash))
  into ok from public.stories_admin_config where id=1;
 if not coalesce(ok,false) then perform pg_sleep(1);end if;
 return coalesce(ok,false);
end $$;
revoke all on function public.ald_stories_check_admin_raw(text) from public,anon,authenticated;

-- Owner check now enforces block + counts guessing on direct RPCs.
create or replace function public.ald_stories_check_admin(p_password text)
returns boolean language plpgsql security definer
set search_path=public,extensions as $$
declare ok boolean;begin
 if public.ald_stories_guard_blocked(null) then return false;end if;
 ok:=public.ald_stories_check_admin_raw(p_password);
 if ok then perform public.ald_stories_guard_success(null,null,null);
 else perform public.ald_stories_guard_fail(null,null,null);end if;
 return ok;
end $$;
revoke all on function public.ald_stories_check_admin(text) from public,anon,authenticated;

create or replace function public.ald_stories_review_auth(p_name text,p_password text)
returns text language plpgsql security definer
set search_path=public,extensions as $$
declare h text;begin
 if public.ald_stories_guard_blocked(null) then return null;end if;
 if p_name is null or trim(p_name)='' then
  if public.ald_stories_check_admin(p_password) then return 'owner';end if;
  return null;end if;
 select password_hash into h from public.stories_review_admins
  where lower(trim(name))=lower(trim(p_name)) and active;
 if h is not null and h=crypt(coalesce(p_password,''),h) then
  perform public.ald_stories_guard_success(null,null,null);return 'admin';end if;
 perform pg_sleep(1);
 perform public.ald_stories_guard_fail(null,null,null);
 return null;
end $$;
revoke all on function public.ald_stories_review_auth(text,text) from public,anon,authenticated;

-- Device-aware login: same payload as ald_stories_review_pending.
create or replace function public.ald_stories_admin_login(
 p_name text,p_password text,p_device_hash text,p_user_agent text,p_country text)
returns jsonb language plpgsql security definer
set search_path=public,extensions as $$
declare role text;begin
 if public.ald_stories_guard_blocked(p_device_hash) then
  return jsonb_build_object('ok',false,'blocked',true,'error',
   '⛔ Blocked: too many wrong password attempts. Waiting will not open it. The site owner can unblock this device in Stories Admin > Security.');
 end if;
 role:=public.ald_stories_review_auth(p_name,p_password);
 if role is null then
  if public.ald_stories_guard_fail(p_device_hash,p_user_agent,p_country,false) then
   return jsonb_build_object('ok',false,'blocked',true,'error',
    '⛔ Blocked: too many wrong password attempts. Waiting will not open it. The site owner can unblock this device in Stories Admin > Security.');
  end if;
  return jsonb_build_object('ok',false,'error','wrong name or password');
 end if;
 perform public.ald_stories_guard_success(p_device_hash,p_user_agent,p_country);
 return jsonb_build_object('ok',true,'role',role,
  'items',coalesce((select jsonb_agg(to_jsonb(s) order by s.created_at)
    from public.stories_submissions s where s.status='pending'),'[]'::jsonb),
  'hold',coalesce((select jsonb_agg(to_jsonb(s) order by s.created_at)
    from public.stories_submissions s where s.status='hold'),'[]'::jsonb),
  'approved',coalesce((select jsonb_agg(jsonb_build_object('id',id,'slug',slug,'title',title,
    'author_name',author_name,'is_robot',is_robot,'published_date',published_date,
    'reviewed_at',reviewed_at,'created_at',created_at) order by reviewed_at desc)
    from public.stories_submissions where status='approved'),'[]'::jsonb),
  'rejected',coalesce((select jsonb_agg(jsonb_build_object('id',id,'title',title,
    'author_name',author_name,'reject_reason',reject_reason,'reviewed_at',reviewed_at)
    order by reviewed_at desc)
    from public.stories_submissions where status='rejected'),'[]'::jsonb));
end $$;
grant execute on function public.ald_stories_admin_login(text,text,text,text,text) to anon,authenticated;

create or replace function public.ald_stories_login_devices(p_password text)
returns jsonb language plpgsql security definer
set search_path=public,extensions as $$
begin
 if not public.ald_stories_check_admin_raw(p_password) then
  perform public.ald_stories_guard_fail(null,null,null);
  return jsonb_build_object('ok',false,'error','owner only');end if;
 return jsonb_build_object('ok',true,
  'blocked_count',(select count(*) from public.stories_login_devices where blocked),
  'devices',coalesce((select jsonb_agg(row_to_json(d)::jsonb order by d.blocked desc,d.last_seen desc)
    from (select left(device_hash,12) as device_id,device_hash,
      left(coalesce(ip_hash,''),12) as ip_id,user_agent,country,
      fail_count,total_fails,blocked,trusted,first_seen,last_seen,last_fail,blocked_at,last_success
      from public.stories_login_devices order by blocked desc,last_seen desc limit 100)d),'[]'::jsonb),
  'blocked_ips',coalesce((select jsonb_agg(row_to_json(i)::jsonb order by i.last_seen desc)
    from (select left(ip_hash,12) as ip_id,ip_hash,fail_count,total_fails,blocked,trusted,last_seen,last_fail,blocked_at
      from public.stories_ip_guard where blocked order by last_seen desc limit 100)i),'[]'::jsonb));
end $$;
grant execute on function public.ald_stories_login_devices(text) to anon,authenticated;

create or replace function public.ald_stories_unblock_device(p_password text,p_device_hash text)
returns jsonb language plpgsql security definer
set search_path=public,extensions as $$
declare ih text;begin
 if not public.ald_stories_check_admin_raw(p_password) then
  perform public.ald_stories_guard_fail(null,null,null);
  return jsonb_build_object('ok',false,'error','owner only');end if;
 select ip_hash into ih from public.stories_login_devices where device_hash=p_device_hash;
 update public.stories_login_devices set blocked=false,blocked_at=null,fail_count=0,last_seen=now()
  where device_hash=p_device_hash;
 if ih is not null then update public.stories_ip_guard
  set blocked=false,blocked_at=null,fail_count=0,last_seen=now() where ip_hash=ih;end if;
 return jsonb_build_object('ok',true);
end $$;
grant execute on function public.ald_stories_unblock_device(text,text) to anon,authenticated;

create or replace function public.ald_stories_unblock_ip(p_password text,p_ip_hash text)
returns jsonb language plpgsql security definer
set search_path=public,extensions as $$
begin
 if not public.ald_stories_check_admin_raw(p_password) then
  perform public.ald_stories_guard_fail(null,null,null);
  return jsonb_build_object('ok',false,'error','owner only');end if;
 update public.stories_ip_guard set blocked=false,blocked_at=null,fail_count=0,last_seen=now()
  where ip_hash=p_ip_hash;
 update public.stories_login_devices set blocked=false,blocked_at=null,fail_count=0,last_seen=now()
  where ip_hash=p_ip_hash and blocked;
 return jsonb_build_object('ok',true);
end $$;
grant execute on function public.ald_stories_unblock_ip(text,text) to anon,authenticated;

create or replace function public.ald_stories_block_device(p_password text,p_device_hash text)
returns jsonb language plpgsql security definer
set search_path=public,extensions as $$
declare ih text;begin
 if not public.ald_stories_check_admin_raw(p_password) then
  perform public.ald_stories_guard_fail(null,null,null);
  return jsonb_build_object('ok',false,'error','owner only');end if;
 select ip_hash into ih from public.stories_login_devices where device_hash=p_device_hash;
 if not exists(select 1 from public.stories_login_devices where device_hash=p_device_hash) then
  return jsonb_build_object('ok',false,'error','device not found');end if;
 update public.stories_login_devices set blocked=true,trusted=false,blocked_at=now(),last_seen=now()
  where device_hash=p_device_hash;
 if ih is not null then update public.stories_ip_guard
  set blocked=true,trusted=false,blocked_at=now(),last_seen=now() where ip_hash=ih;end if;
 return jsonb_build_object('ok',true);
end $$;
grant execute on function public.ald_stories_block_device(text,text) to anon,authenticated;
notify pgrst,'reload schema';
