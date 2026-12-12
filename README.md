# مسار للغة العربية · Masar

An adaptive Arabic-language platform for native speakers, grades 6–12 (UAE MoE) / Years 7–13 (British). It is built around a knowledge-space model:

- An initial knowledge check places each student.
- A mastery wheel has five strands: reading, writing, language, speaking and listening.
- Students learn from their "ready to learn" outer fringe.
- A progress check runs after every 8 skills learned.
- Each term (T1–T3) has a mock exam that follows the MoE exam structure.

## Architecture

| Layer | What |
|---|---|
| Frontend | A single static page (`index.html`), built by concatenating `src/` with `build.sh`. Vanilla JS, RTL, no framework. |
| Hosting | Vercel (static). `vercel.json` runs `sh build.sh` and serves `dist/`. |
| Database / Auth | Supabase. Tables are prefixed `masar_` with row-level security (`supabase/migrations`). The `masar-register` Edge Function handles sign-up. |

### Accounts (class-code flow)

1. A teacher creates an account (email + password), then creates a class. The class gets a code such as `MSR-7K2QX`.
2. A student chooses «سجّل برمز الصف», enters the code, and confirms the class on the «هل هذا صفّك؟» screen. The student then creates a username and password and starts with the initial knowledge check.
3. Students sign in with their username. Teachers sign in with their email.
4. Progress, essays and assignments sync to the database. The teacher dashboard reads the real class roster: wheel, heatmap, alerts, essay grading and assignments.
5. «جرّب المنصّة بلا حساب» opens a local demo with a simulated class.

## Develop

```sh
./build.sh          # writes index.html and dist/index.html
npm i && npm test   # data checks + jsdom flow tests (incl. a mocked Supabase cloud flow)
```

### Source order

`head.html` → `c1` passages → `c2` reading & listening → `c3` language, writing & speaking → `c4` exam-style items → `c5` exam structures → `app.js` core → `app2b.js` teacher & mock exam → `cloud.js` accounts & sync → `tail.html`.

### Content status

- Grade 10 is complete: 39 skills and 236+ items from the MoE term books.
- Other grades show «قيد الإعداد» until their skill maps are built.
