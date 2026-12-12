-- Masar (مسار) schema. Lives in a shared Supabase project, so every object is prefixed masar_.
create table public.masar_profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('student','teacher')),
  full_name text not null check (char_length(full_name) between 2 and 80),
  username text unique,
  school text,
  created_at timestamptz not null default now()
);
create table public.masar_classes(
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.masar_profiles(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  grade int not null check (grade between 6 and 12),
  curriculum text not null default 'moe' check (curriculum in ('moe','uk')),
  code text not null unique,
  created_at timestamptz not null default now()
);
create table public.masar_enrollments(
  class_id uuid not null references public.masar_classes(id) on delete cascade,
  student_id uuid not null references public.masar_profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key(class_id, student_id)
);
create table public.masar_progress(
  student_id uuid not null references public.masar_profiles(id) on delete cascade,
  grade int not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key(student_id, grade)
);
create table public.masar_submissions(
  student_id uuid not null references public.masar_profiles(id) on delete cascade,
  local_id bigint not null,
  grade int not null default 10,
  data jsonb not null,
  status text not null default 'pending' check (status in ('pending','ok','ret')),
  fb text,
  seen boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key(student_id, local_id)
);
create table public.masar_assignments(
  class_id uuid not null references public.masar_classes(id) on delete cascade,
  skill_id text not null,
  created_at timestamptz not null default now(),
  primary key(class_id, skill_id)
);
create index on public.masar_classes(teacher_id);
create index on public.masar_enrollments(student_id);

create or replace function public.masar_is_teacher_of(p_student uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from masar_enrollments e join masar_classes c on c.id=e.class_id
                where e.student_id=p_student and c.teacher_id=auth.uid()); $$;
create or replace function public.masar_is_my_teacher(p_teacher uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from masar_enrollments e join masar_classes c on c.id=e.class_id
                where e.student_id=auth.uid() and c.teacher_id=p_teacher); $$;
create or replace function public.masar_in_class(p_class uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from masar_enrollments where class_id=p_class and student_id=auth.uid()); $$;
create or replace function public.masar_owns_class(p_class uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from masar_classes where id=p_class and teacher_id=auth.uid()); $$;

-- "Is this your class?" lookup before a student signs up
create or replace function public.masar_lookup_class(p_code text)
returns table(class_name text, grade int, curriculum text, teacher_name text)
language sql stable security definer set search_path = public as $$
  select c.name, c.grade, c.curriculum, p.full_name from masar_classes c join masar_profiles p on p.id=c.teacher_id
  where c.code = upper(trim(p_code)) limit 1; $$;

create or replace function public.masar_join_class(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_class uuid;
begin
  if not exists(select 1 from masar_profiles where id=auth.uid() and role='student') then raise exception 'not a student'; end if;
  select id into v_class from masar_classes where code=upper(trim(p_code));
  if v_class is null then raise exception 'invalid code'; end if;
  insert into masar_enrollments(class_id,student_id) values (v_class,auth.uid()) on conflict do nothing;
  return v_class;
end $$;

create or replace function public.masar_create_class(p_name text, p_grade int, p_curriculum text) returns public.masar_classes
language plpgsql security definer set search_path = public as $$
declare v_code text; r masar_classes; alphabet text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; i int;
begin
  if not exists(select 1 from masar_profiles where id=auth.uid() and role='teacher') then raise exception 'not a teacher'; end if;
  loop
    v_code := 'MSR-';
    for i in 1..5 loop v_code := v_code || substr(alphabet, 1+floor(random()*length(alphabet))::int, 1); end loop;
    exit when not exists(select 1 from masar_classes where code=v_code);
  end loop;
  insert into masar_classes(teacher_id,name,grade,curriculum,code) values(auth.uid(),p_name,p_grade,coalesce(p_curriculum,'moe'),v_code) returning * into r;
  return r;
end $$;
revoke execute on function public.masar_create_class(text,int,text), public.masar_join_class(text) from anon;

-- students edit only their text (a new text = resubmission); teachers change only status/feedback
create or replace function public.masar_sub_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() = new.student_id then
    if tg_op='INSERT' then new.status := 'pending'; new.fb := null; new.seen := true;
    else
      if (new.data->>'text') is distinct from (old.data->>'text') then new.status := 'pending'; new.fb := null;
      else new.status := old.status; new.fb := old.fb; end if;
    end if;
  else
    if tg_op='UPDATE' then new.data := old.data; new.student_id := old.student_id; new.local_id := old.local_id; end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger masar_sub_guard before insert or update on public.masar_submissions for each row execute function public.masar_sub_guard();

alter table public.masar_profiles enable row level security;
alter table public.masar_classes enable row level security;
alter table public.masar_enrollments enable row level security;
alter table public.masar_progress enable row level security;
alter table public.masar_submissions enable row level security;
alter table public.masar_assignments enable row level security;

create policy "own profile" on public.masar_profiles for select to authenticated using (id=(select auth.uid()) or public.masar_is_teacher_of(id));
create policy "profile read my teacher" on public.masar_profiles for select to authenticated using (public.masar_is_my_teacher(id));
create policy "update own profile" on public.masar_profiles for update to authenticated using (id=(select auth.uid())) with check (id=(select auth.uid()));
create policy "classes read" on public.masar_classes for select to authenticated using (teacher_id=(select auth.uid()) or public.masar_in_class(id));
create policy "classes update" on public.masar_classes for update to authenticated using (teacher_id=(select auth.uid())) with check (teacher_id=(select auth.uid()));
create policy "classes delete" on public.masar_classes for delete to authenticated using (teacher_id=(select auth.uid()));
create policy "enroll read" on public.masar_enrollments for select to authenticated using (student_id=(select auth.uid()) or public.masar_owns_class(class_id));
create policy "enroll remove" on public.masar_enrollments for delete to authenticated using (public.masar_owns_class(class_id));
create policy "enroll leave" on public.masar_enrollments for delete to authenticated using (student_id=(select auth.uid()));
create policy "progress own" on public.masar_progress for all to authenticated using (student_id=(select auth.uid())) with check (student_id=(select auth.uid()));
create policy "progress teacher read" on public.masar_progress for select to authenticated using (public.masar_is_teacher_of(student_id));
create policy "subs own read" on public.masar_submissions for select to authenticated using (student_id=(select auth.uid()) or public.masar_is_teacher_of(student_id));
create policy "subs own insert" on public.masar_submissions for insert to authenticated with check (student_id=(select auth.uid()));
create policy "subs own update" on public.masar_submissions for update to authenticated using (student_id=(select auth.uid()) or public.masar_is_teacher_of(student_id));
create policy "asg read" on public.masar_assignments for select to authenticated using (public.masar_owns_class(class_id) or public.masar_in_class(class_id));
create policy "asg write" on public.masar_assignments for insert to authenticated with check (public.masar_owns_class(class_id));
create policy "asg delete" on public.masar_assignments for delete to authenticated using (public.masar_owns_class(class_id));
