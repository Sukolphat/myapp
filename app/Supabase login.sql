-- รันใน Supabase > SQL Editor (ครั้งเดียว)
-- ตาราง tbluser ต้องมีคอลัมน์ username, password (varchar)

create extension if not exists pgcrypto with schema extensions;

-- ให้ชื่อผู้ใช้ไม่ซ้ำ (ถ้ามีข้อมูลซ้ำอยู่จะ error ให้ลบแถวซ้ำก่อน)
alter table public.tbluser add constraint tbluser_username_key unique (username);
-- เผื่อเก็บรหัสผ่านแบบเข้ารหัส (bcrypt ยาว 60 ตัวอักษร)
alter table public.tbluser alter column password type varchar(100);

-- ปิดการเข้าถึงตารางตรงๆ จาก anon key (ไม่สร้าง policy ใดๆ)
alter table public.tbluser enable row level security;

create or replace function public.login_user(p_username text, p_password text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare r public.tbluser%rowtype;
begin
  select * into r from public.tbluser where username = p_username limit 1;
  if found and (r.password = p_password
                or (r.password like '$2%' and r.password = crypt(p_password, r.password))) then
    return json_build_object('ok', true, 'username', r.username);
  end if;
  perform pg_sleep(0.6);  -- หน่วงเวลาเมื่อผิด ลดการเดารหัสรัวๆ
  return json_build_object('ok', false);
end $$;

create or replace function public.register_user(p_username text, p_password text)
returns json language plpgsql security definer set search_path = public, extensions as $$
begin
  if length(p_username) < 3 or length(p_password) < 6 then
    return json_build_object('ok', false, 'error', 'invalid');
  end if;
  if exists (select 1 from public.tbluser where username = p_username) then
    return json_build_object('ok', false, 'error', 'exists');
  end if;
  insert into public.tbluser (username, password) values (p_username, crypt(p_password, gen_salt('bf')));
  return json_build_object('ok', true, 'username', p_username);
end $$;

revoke all on function public.login_user(text, text), public.register_user(text, text) from public;
grant execute on function public.login_user(text, text), public.register_user(text, text) to anon;

-- (ทางเลือก) เปลี่ยนรหัสผ่านแบบข้อความธรรมดาที่มีอยู่แล้วให้เป็นแบบเข้ารหัส
-- update public.tbluser set password = crypt(password, gen_salt('bf')) where password not like '$2%';