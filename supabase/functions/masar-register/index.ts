// Masar sign-up (deployed with verify_jwt = false; it validates its own input).
// Students: class code + username + password (login email is synthetic).
// Teachers: real email + password. Accounts are created already confirmed.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const STUDENT_DOMAIN = 'students.masar-arabic.app';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  let b: any;
  try { b = await req.json(); } catch { return json({ error: 'bad_json' }, 400); }
  const role = b.role === 'teacher' ? 'teacher' : 'student';
  const full_name = String(b.full_name || '').trim().replace(/\s+/g, ' ');
  const password = String(b.password || '');
  if (full_name.length < 2 || full_name.length > 80) return json({ error: 'name' }, 400);
  if (password.length < 6 || password.length > 72) return json({ error: 'password' }, 400);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

  let email = '', username: string | null = null, classId: string | null = null;
  if (role === 'student') {
    username = String(b.username || '').trim().toLowerCase();
    if (!/^[a-z0-9._]{3,20}$/.test(username)) return json({ error: 'username' }, 400);
    const code = String(b.class_code || '').trim().toUpperCase();
    const { data: cls } = await admin.from('masar_classes').select('id').eq('code', code).maybeSingle();
    if (!cls) return json({ error: 'class_code' }, 400);
    classId = cls.id;
    const { data: taken } = await admin.from('masar_profiles').select('id').eq('username', username).maybeSingle();
    if (taken) return json({ error: 'username_taken' }, 409);
    email = `${username}@${STUDENT_DOMAIN}`;
  } else {
    email = String(b.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.endsWith('@' + STUDENT_DOMAIN)) return json({ error: 'email' }, 400);
  }

  const { data: created, error: e1 } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { app: 'masar', role, full_name } });
  if (e1 || !created?.user) {
    const msg = String(e1?.message || '');
    return json({ error: /already|registered|exists/i.test(msg) ? (role === 'student' ? 'username_taken' : 'email_taken') : 'create_failed' }, 409);
  }
  const uid = created.user.id;
  const { error: e2 } = await admin.from('masar_profiles').insert({ id: uid, role, full_name, username, school: b.school ? String(b.school).slice(0, 120) : null });
  if (e2) { await admin.auth.admin.deleteUser(uid); return json({ error: 'profile_failed' }, 500); }
  if (classId) await admin.from('masar_enrollments').insert({ class_id: classId, student_id: uid });
  return json({ ok: true, email });
});
