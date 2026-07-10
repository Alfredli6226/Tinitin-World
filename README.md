# 🎪 TiniTin White-Label Platform

Multi-tenant white-label platform for indoor playground management, built with Next.js 16, Supabase, and NextAuth v5.

## Architecture

- **Multi-tenant**: All data isolated by `tenant_id`
- **Routes**: `/[tenant]/` pattern for customer-facing pages, `/admin/` for management
- **Auth**: NextAuth v5 with Credentials provider (bcryptjs password hashing)
- **Database**: Supabase with Row-Level Security

## Stack

- **Next.js 16** — App Router, Turbopack
- **Supabase** — Database + RLS
- **NextAuth v5** — Admin authentication
- **bcryptjs** — Password hashing
- **Tailwind CSS v4** — Styling

## Project Structure

```
src/
  app/
    [tenant]/           # Customer-facing pages (tenant-scoped)
      page.tsx          # Tenant homepage
      tickets/          # Ticket booking
      party/            # Birthday parties
      school-trip/      # School trips
    admin/              # Admin dashboard
      login/            # Admin login
      dashboard/        # Dashboard
      cms-editor/       # Content management
      tickets/          # Ticket management
      packages/         # Package management
      customers/        # Customer management
    api/
      auth/[...nextauth]/  # NextAuth API route
      admin/
        tenants/        # Tenant CRUD
        content/        # Content blocks CRUD
  lib/
    supabase.ts         # Supabase client (public + service role)
    auth.ts             # NextAuth config
    auth-context.tsx    # Client-side auth context
    tenant.ts           # Tenant resolution utilities
supabase/migrations/    # Database migrations
```

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment Variables

Copy `.env.local` and fill in the values:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://aultuckuvussdyynglkj.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
NEXTAUTH_SECRET=<your-secret>
NEXTAUTH_URL=http://localhost:3000
ADMIN_EMAIL=alfredli@hmadigital.asia
ADMIN_PASSWORD_HASH=<bcrypt-hash>
```

### 3. Run Migrations

Apply the Supabase migration in `supabase/migrations/`:

```bash
# Copy the SQL to Supabase SQL Editor and run it
# Or use: npx supabase db push
```

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment

### Vercel (Already Deployed)

The project is deployed at **https://tinitin-platform.vercel.app**.

**Full routes work at preview URLs** - the production alias needs to be updated after connecting to GitHub.

### GitHub Setup (Manual Steps Needed)

1. **Create the GitHub repo**:
   - Go to https://github.com/new
   - Repo name: `tinitin-platform`
   - Owner: `Alfredli6226`
   - Visibility: Public
   - Don't initialize with README

2. **Push the code**:
   ```bash
   cd ~/projects/tinitin-platform
   git remote set-url origin git@github.com:Alfredli6226/tinitin-platform.git
   git push -u origin main
   ```

3. **Connect Vercel to GitHub**:
   - Go to https://vercel.com/alfredli6226s-projects/tinitin-platform
   - Settings → Git → Connect Git Repository
   - Select `Alfredli6226/tinitin-platform`
   - Deploy will trigger automatically

4. **Update Vercel env vars** (already set):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD_HASH`
   - `ADMIN_NAME`

### Supabase Setup

1. Go to https://supabase.com/dashboard/project/aultuckuvussdyynglkj
2. Open SQL Editor
3. Run the contents of `supabase/migrations/20260710000000_tt_platform.sql`

## Deployment URLs

| Environment | URL |
|------------|-----|
| Production | https://tinitin-platform.vercel.app |
| Admin Login | https://tinitin-platform.vercel.app/admin/login |
| TiniTin Town | https://tinitin-platform.vercel.app/tinitin-town |

## Admin Access

- **Email**: alfredli@hmadigital.asia
- **Password**: 123456

## Tenant Configuration

To add a new tenant:
1. Add to `tt_tenants` table
2. Create route `src/app/[slug]/` pages
3. Configure branding (colors, logo)

## License

Private — HMA Digital
