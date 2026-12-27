-- Run once in a fresh Supabase project. Enable email confirmation in Auth.
-- Do not use editable account metadata for authorization.
create or replace function public.school_signup()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.email is null or lower(new.email) !~ '^[^@[:space:]]+@uwcchina[.]org$' then
    raise exception 'A school email is required';
  end if;
  return new;
end $$;
create trigger school_signup before insert or update of email on auth.users
  for each row execute function public.school_signup();

create table public.leader_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  allowed text[] not null check (cardinality(allowed)>0),
  selected text[] not null default '{}' check (cardinality(selected)<=3 and selected <@ allowed)
);
alter table public.leader_access enable row level security;
revoke all on public.leader_access from anon,authenticated,public;
grant select on public.leader_access to authenticated;
create policy read_own on public.leader_access for select to authenticated using (user_id=auth.uid());

-- A trusted administrator creates a row only after verifying the Leader and their specific assignments.
-- A single conditional write prevents concurrent selections from increasing access.
create function public.select_projects(choices text[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if choices is null or cardinality(choices) not between 1 and 3
    or cardinality(choices) <> (select count(distinct c) from unnest(choices) c)
  then raise exception 'Choose one to three different projects'; end if;
  update public.leader_access set selected=choices
   where user_id=auth.uid() and choices <@ allowed and cardinality(selected)=0
     and exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null);
  if not found then raise exception 'Selection unavailable'; end if;
end $$;
revoke all on function public.select_projects(text[]) from public,anon;
grant execute on function public.select_projects(text[]) to authenticated;

create table public.project_edits(
 id text primary key,
 about text not null check(length(trim(about)) between 1 and 1500),
 location text not null check(length(trim(location)) between 1 and 120)
);
alter table public.project_edits enable row level security;
revoke all on public.project_edits from anon,authenticated,public;
grant select on public.project_edits to anon,authenticated;
grant insert,update on public.project_edits to authenticated;
create policy published on public.project_edits for select to anon,authenticated using(true);
create policy add_assigned on public.project_edits for insert to authenticated
 with check(exists(select 1 from public.leader_access a where a.user_id=auth.uid() and id=any(a.selected)));
create policy edit_assigned on public.project_edits for update to authenticated
 using(exists(select 1 from public.leader_access a where a.user_id=auth.uid() and id=any(a.selected)))
 with check(exists(select 1 from public.leader_access a where a.user_id=auth.uid() and id=any(a.selected)));
