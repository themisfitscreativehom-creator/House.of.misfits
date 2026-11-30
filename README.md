# HOM — House of Misfits

React + TypeScript + Vite + Tailwind + Supabase.

## Pages

| Route | What it is |
|---|---|
| `/` | **Landing page** (design 4) with two buttons: **Lesgo** (goes to `/home`) and **Registrations** |
| `/home` | The main site: carousel of the four teams. Bottom right: **Events** and **About us** |
| `/registrations` | Buttons that open Google Forms. Managed from the admin page |
| `/events` | Gallery of events (photo, name, details) |
| `/events/:id` | One event, with the achievements earned there |
| `/about` | Who are we, Our legacy, Our teams |
| `/sector/:slug` | One page per team: description, sub-teams, achievements tagged to that team |
| `/admin` | Login required. Add / edit / delete events (with photo upload) and achievements |

## Editing text

- About page text: `src/data/content.ts`
- Team descriptions and sub-teams: `src/data/sectors.ts`

Edit, commit, push — Vercel redeploys.

## Supabase setup (once)

1. Create a project at supabase.com.
2. **SQL Editor** → paste all of `supabase/schema.sql` (also provided as `hom-supabase-schema.sql`) → Run.
   This creates the `events`, `achievements` and `registration_links` tables, the public `event-images` storage bucket, and the security rules
   (everyone can read; only a logged-in admin can change anything).
3. **Authentication → Providers**: make sure Email is enabled.
4. **Authentication → Users → Add user**: create ONE admin account. Don't enable public sign-ups.
5. **Project Settings → API**: copy the Project URL and the `anon public` key.

## Environment variables

Local: copy `.env.example` to `.env.local` and fill in the two values.
Vercel: **Settings → Environment Variables** → add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then redeploy.

```bash
npm install
npm run dev
```

## Using /admin

- **Events**: add a name, optional date, details and a photo (JPG/PNG/WebP/GIF, up to 5 MB). Use the pencil to edit, the bin to delete
  (deleting an event also deletes its achievements and its photo).
- **Registration buttons**: type the button text (e.g. "Malhaar auditions"), paste the Google Form link, optionally set the order
  (1 = first). It appears on `/registrations` straight away and opens the form in a new tab. Edit with the pencil, remove with the bin.
- **Achievements**: pick an event, add a title and optional description. Optionally tag a team — it then also appears on that team's page.

## Design (laptop version)

Backgrounds and text colours apply from 640px wide and up. **Phones keep the original dark layout** until the phone designs arrive.

| Page | Background | Text |
|---|---|---|
| Events + event detail | `src/assets/backgrounds/events-bg.webp` (design 5) | white |
| Team pages (Malhaar, Prahaar, MnD, FDL) | `cohort-bg.webp` (design 6) | dark |
| About us | `about-bg.webp` (design 7) | white |
| Home carousel | coloured per team (unchanged) | white |

Text colour is a single variable per page (`--fg` in `src/index.css`), used in code as `text-fg`, `text-fg/70`, `border-fg/20`.
To add or retheme a page, add a `.themed-xxx` block in `index.css` and a background in `src/components/ThemedPage.tsx`.

Design 4 is the landing page (`Landing.tsx`). Design 8 is the Registrations page background.

## Logos

All in `src/assets/logos/` (shrunk from the 12,000px originals):
- `hom-logo.webp` — club logo (home page top-left, About header, browser tab icon `public/favicon.png`)
- `malhaar.webp`, `prahaar.webp`, `fdl.webp` — team logos
- MnD currently reuses the Malhaar logo. When its own logo is ready: save it as `src/assets/logos/mnd.webp`, then in
  `src/data/sectors.ts` import it and replace `const mndLogo = malhaarLogo;`.

Note: the Malhaar logo's open mouth and the FDL character's eyes were transparent (see-through) in the supplied files, so they were
filled (dark violet / soft white) in the web copies. Your originals are untouched.

## Fonts

- Headings and sub-headings: **Anton** (unchanged).
- Everything else (paragraphs, labels, buttons): **Lazy Dog**.
- The admin page stays in Inter so forms remain easy to read.

Lazy Dog is not a Google Font, so the file must be added by you: put it in `public/fonts/` named `LazyDog.ttf`
(or `.woff2` / `.otf`) and redeploy. Until then the site shows Inter. Check the font's licence allows website use.

See `PROGRESS.md` for the build checklist.
