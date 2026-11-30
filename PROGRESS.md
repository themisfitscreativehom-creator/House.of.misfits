# HOM — build progress (resume file)

If work was interrupted: read this file, find the first unchecked box, continue from there.
Latest zip is always saved to the user's downloads as `hom-club.zip`.
The SQL is also saved separately as `hom-supabase-schema.sql`.

## Round 2 request (events + about + admin)

- [x] 1. Stage 1 — content data (`src/data/content.ts`), sector data updated (descriptions, sub-teams)
- [x] 2. Stage 2 — About page rewritten (Who are we / Our legacy / Our teams), achievements section removed
- [x] 3. Stage 3 — Sector pages show description + sub-teams + achievements tagged to that team
- [x] 4. Stage 4 — Supabase schema (events, achievements, storage bucket) + types + hooks
- [x] 5. Stage 5 — Events gallery page (`/events`) + event detail page with achievements (`/events/:id`)
- [x] 6. Stage 6 — Admin page: events CRUD with image upload, achievements CRUD
- [x] 7. Stage 7 — Home page: "Events" link above "About us" (bottom right)
- [x] 8. Stage 8 — Final type-check, build, README update, zip + separate SQL file

## Waiting on the user (do NOT do yet)
- Fonts, official logos, background images, colour theme
- Second new bottom-right home option (user said "two new options" but only named Events)

## Assumptions made
- MnD sub-teams split as: Photography, Videography, Documentation, Content Writing, Editing,
  Cinematography, Content Ideation, Social Media, Graphic Design and Tech
- About-page text is stored in `src/data/content.ts` (edit there), not in the database
- Achievements belong to an event; they can optionally be tagged with a team so they also show on that team's page

---

## Round 3 request (designs) — laptop only, phone layout stays as it was

Design files supplied by the user (zip): 4–8.png backgrounds, logos. Mapping the user gave:
- 4.png  -> leave alone (it's a landing-page style design; NOT used yet)
- 5.png  -> Events pages background
- 6.png  -> all team ("cohort") pages background (Malhaar, Prahaar, MnD, FDL)
- 7.png  -> About us background
- 8.png  -> not assigned (unused)
- `logo w_o bg.png` -> overall club logo
- `fdl  circle w_o bg.png` / `prah circle w_o bg.png` / `mal circle w_p bg.png` -> FDL / Prahaar / Malhaar logos
- MnD uses the Malhaar logo for now
- Font: body content in "Lazy Dog"; headings + sub-headings stay Anton. Text colour must contrast with each background.

Checklist:
- [x] R3-1 Optimise images (backgrounds -> webp, logos cropped/resized, favicon)
- [x] R3-2 Theme system (Tailwind `fg` colour var, `font-body`, @font-face Lazy Dog, themed page wrapper)
- [x] R3-3 Events + event detail pages use 5.png, white text
- [x] R3-4 Team pages use 6.png, dark text
- [x] R3-5 About page uses 7.png, white text
- [x] R3-6 Official logo in Hero + header + favicon; team logos in carousel/team pages
- [x] R3-7 Build, README, zip

Waiting on the user: the Lazy Dog font FILE (put in `public/fonts/`, see README there). Not downloadable from the sandbox; licence unknown.

## Round 3 status: DONE (verified with real screenshots at 1366x768 and 390x844)
Extra fixes made along the way:
- Carousel logo sizes reworked for round logos on laptop (phone sizes untouched)
- Carousel name for MnD shortened to "MnD" (the long name ran off-screen)
- Header logo hidden on Events/Team pages (artwork fills that corner)
- Gentle left-side scrim on Events background; 15% scrim on About for contrast (5.2:1 -> ~6.7:1)
- Malhaar mouth + FDL eye holes filled in the web copies of the logos
Still waiting on user: LazyDog font file; MnD logo; phone designs; decision on design 4 (landing page) and 8.

---

## Round 4 request — landing page + registrations

- `/` becomes a NEW landing page: design 4.png as background, two buttons: **Lesgo** -> `/home` (the carousel site), **Registrations** -> `/registrations`
- The carousel site moves from `/` to `/home`; all "Back home" links point to `/home`
- `/registrations` lists buttons managed in the admin (label + Google Form link); clicking opens the form in a new tab
- Admin gets a "Registration buttons" section (add / edit / delete / order)
- New table `registration_links` in the SQL (full idempotent schema re-saved as `hom-supabase-schema.sql`)
- Registrations page uses design 8.png (previously unassigned) — easy to swap

Checklist:
- [x] R4-1 Assets (landing-bg.webp from 4.png, registrations-bg.webp from 8.png)
- [x] R4-2 Types + hook + SQL (registration_links)
- [x] R4-3 Landing page component
- [x] R4-4 Registrations page + theme
- [x] R4-5 Admin: registration buttons manager
- [x] R4-6 Routes + "Back home" links -> /home
- [x] R4-7 Build, screenshots, README, zip + SQL

## Round 4 status: DONE (checked with screenshots + a fake-database test: Lesgo -> /home, Registrations -> /registrations,
form buttons open in a new tab, javascript: links are filtered out).
USER MUST RE-RUN `hom-supabase-schema.sql` in Supabase (adds the registration_links table; safe to run again).
