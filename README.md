# TryFirst

**One Small Life Experiment at a Time.**  
Hal tijaabo yar oo nololeed mar kasta.

TryFirst is a personal experiment platform for planning small behaviour experiments, tracking daily tasks, and reviewing progress.

## Stack
- Next.js 16 App Router, React, TypeScript
- Tailwind CSS
- Supabase Auth and PostgreSQL
- Cloudflare Pages hosting with static export

## Local setup
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase project.
5. Run `npm run dev` and open http://localhost:3000.

## Cloudflare Pages
The production site is built from the `main` branch of this repository.

- Build command: `npm run build`
- Build output directory: `out`
- Required build variables:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Configure the Supabase Auth Site URL and allowed redirect URLs to include the deployed Cloudflare Pages domain. Add the deployed domain to Google OAuth's authorized redirect/origin settings as required by the Supabase Google provider.

Never commit a private service-role key. Browser-facing Supabase publishable keys are intended for public use; Row Level Security must protect user data.

## Database
The SQL migrations in `supabase/migrations` define the TryFirst tables, indexes, triggers, and access policies. Apply migrations to the intended Supabase project before launch. Do not replace or reset an existing production database as part of hosting migration.

## Quality checks
Run `npm run typecheck` and `npm run build`. Before launch, test email sign-up/sign-in, Google OAuth, sign-out, experiment creation and editing, task completion, deletion, user data isolation, and mobile layouts.
