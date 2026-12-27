# TryFirst

**One Small Life Experiment at a Time.**  
Hal tijaabo yar oo nololeed mar kasta.

TryFirst waa Personal Experiment Platform: qofku wuxuu doortaa isbeddel yar, qeexaa muddada iyo hadafka, maalin kasta ayuu diiwaangeliyaa, kadibna wuxuu qiimeeyaa waxa u shaqeeyay.

## Stack
- Next.js 14 (App Router) + React + TypeScript
- Tailwind CSS
- Supabase Auth + PostgreSQL + Row Level Security
- GitHub source control; Vercel-ready

## Features
- Email/password sign up and sign in
- Somali-first interface with Somali/English switch
- Light and dark appearance
- Create, edit, archive, and delete experiments
- 1–20 experiments per account (database-enforced)
- Daily check-ins: completion, feelings, obstacles, learning, rating
- Progress, completed/missed days, calendar, and insights
- Responsive dashboard for mobile, tablet, and desktop
- Private user data protected by Supabase RLS

## Local setup
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from Supabase project `xowmgbhybhzzdoqucbld`.
5. Run `npm run dev` and open http://localhost:3000.

## Supabase
The migration in `supabase/migrations/202612270001_tryfirst_initial_schema.sql` creates:
- `experiments` and `experiment_logs`
- indexes and updated-at triggers
- a database-enforced maximum of 20 experiments per user
- Row Level Security policies for each user's own records

Enable Email authentication in Supabase. For production, configure the Auth Site URL and allowed redirect URLs for your deployed domain.

## Deploy to Vercel
Import this repository into Vercel and add the two public environment variables above. Never commit a private service-role key. The publishable key is designed for browser use; RLS is mandatory.

## Product rules
- Users may create from 1 through 20 experiments; examples are optional.
- The user controls the experiment name, description, behaviour, reason, duration, dates, goal, and daily reflection question.
- A missed day is data, not failure. Avoid guilt-based language.
- TryFirst is a personal reflection tool, not a medical diagnosis or a guarantee of outcomes.

## Before public launch
Run `npm run typecheck` and `npm run build`; test sign-up email confirmation, sign-in, CRUD, daily logs, RLS isolation, and the full experience on mobile/tablet/desktop. Add password recovery and email-change flows before a public production launch.
