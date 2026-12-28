-- Version 9.9.52 LOCKED Contact optional photo. Run ONCE newspaper Supabase rvbtvnmmztkggtbamxsh. Safe re-run.
alter table public.ald_contact_messages add column if not exists photo_data text;
alter table public.ald_contact_messages drop constraint if exists ald_contact_photo_check;
alter table public.ald_contact_messages add constraint ald_contact_photo_check check (photo_data is null or (char_length(photo_data)<=160000 and photo_data ~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$'));
create or replace function public.ald_submit_contact_message(p_name text,p_email text,p_topic text,p_subject text,p_message text,p_website text default '',p_photo_data text default null)
returns jsonb language plpgsql security definer set search_path=public as $$
declare new_id bigint;
begin
 if coalesce(p_website,'')<>'' then return jsonb_build_object('ok',true,'id',null); end if;
 p_name:=trim(coalesce(p_name,'')); p_email:=lower(trim(coalesce(p_email,''))); p_topic:=lower(trim(coalesce(p_topic,'general'))); p_subject:=nullif(trim(coalesce(p_subject,'')),''); p_message:=trim(coalesce(p_message,''));
 if char_length(p_name)<2 or char_length(p_name)>120 then raise exception 'Please enter your name.'; end if;
 if p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(p_email)>160 then raise exception 'Please enter a valid Gmail / email address so we can reply.'; end if;
 if p_topic not in ('general','news-tip','correction','advertising','other') then p_topic:='general'; end if;
 if char_length(coalesce(p_subject,''))>200 then raise exception 'Subject is too long.'; end if;
 if char_length(p_message)<10 or char_length(p_message)>5000 then raise exception 'Please write your message (at least 10 characters).'; end if;
 if p_photo_data is not null and (char_length(p_photo_data)>160000 or p_photo_data !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$') then raise exception 'Invalid photo.'; end if;
 if (select count(*) from public.ald_contact_messages where created_at>now()-interval '1 hour')>=20 then raise exception 'Too many messages right now. Please try again later.'; end if;
 if (select count(*) from public.ald_contact_messages where lower(sender_email)=p_email and created_at>now()-interval '1 day')>=3 then raise exception 'Message limit reached for today. Please try again tomorrow.'; end if;
 if exists(select 1 from public.ald_contact_messages where lower(sender_email)=p_email and message=p_message and created_at>now()-interval '1 day') then raise exception 'This message was already received. We will reply to your Gmail.'; end if;
 insert into public.ald_contact_messages(sender_name,sender_email,topic,subject,message,photo_data) values(p_name,p_email,p_topic,p_subject,p_message,p_photo_data) returning id into new_id;
 return jsonb_build_object('ok',true,'id',new_id);
end $$;
create or replace function public.ald_admin_contact_messages(p_password text) returns jsonb language plpgsql security definer set search_path=public as $$
begin perform public.ald_check_admin(p_password);
 return jsonb_build_object('total',(select count(*) from public.ald_contact_messages),'new_count',(select count(*) from public.ald_contact_messages where status='new'),'messages',coalesce((select jsonb_agg(row_to_json(m)::jsonb order by m.created_at desc) from (select id,sender_name,sender_email,topic,subject,message,photo_data,status,reply_subject,reply_message,replied_at,created_at,updated_at from public.ald_contact_messages order by created_at desc limit 200)m),'[]'::jsonb));
end $$;
revoke all on function public.ald_submit_contact_message(text,text,text,text,text,text,text) from public;
grant execute on function public.ald_submit_contact_message(text,text,text,text,text,text,text) to anon,authenticated;
grant execute on function public.ald_admin_contact_messages(text) to anon,authenticated;
notify pgrst,'reload schema';
