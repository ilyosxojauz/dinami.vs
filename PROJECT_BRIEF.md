# DINAMI.VS project brief

## Creative direction

Build a premium multi-page site for DINAMI.VS. Use the cinematic appearance, layout quality, animation, and interactive experience of the design reference as inspiration. Implement original code, branding, and assets. Respect copyright and use licensed assets. [Design reference](https://ecstasyvs.pages.dev/)

| Role | Color |
| --- | --- |
| Dark canvas | Graphite `#232429` |
| Accent and production panels | Ultramarine `#213DA0` |
| Light canvas and light text | Paper `#E4E5EB` |

Use these three colors for both interface themes. Preserve the source colors of portfolio images and videos. Preferred display faces are Helvetica Neue 93 Black Extended, Helvetica Black Extended, and Helvetica Neue 95 Black. Use licensed files only. Installed Archivo Black, Arial Black, and DejaVu Sans serve as fallbacks, including Cyrillic text.

## Approved business information

- 6 years of experience and 150+ brands served
- 5 team members consisting of 2 camera operators, 2 editors, and 1 manager
- Own production equipment
- Full production covering ideas, shooting, and editing

| Offering | Price (USD) |
| --- | --- |
| 1 video | $150 |
| 3 videos | $300 |
| 10 videos | $850 |
| Advertising on DINAMI.VS's own Instagram profile | $500 |

[DINAMI.VS Instagram](https://www.instagram.com/dinami.vs/)

### Portfolio

- [Instagram Reel DgVddl_NsSE](https://www.instagram.com/reel/DgVddl_NsSE/)
- [Instagram Reel Dgh02Pks8yR](https://www.instagram.com/reel/Dgh02Pks8yR/)
- [Instagram Reel DgpEVLHMUQ1](https://www.instagram.com/reel/DgpEVLHMUQ1/)
- [Instagram Reel DgiGpZUsWwz](https://www.instagram.com/reel/DgiGpZUsWwz/)
- [Instagram Reel DgpM40Js9mi](https://www.instagram.com/reel/DgpM40Js9mi/)

Use the supplied business information and confirmed details from the client. Keep concept artwork distinct from client portfolio work.

## Technology and routes

Use Next.js App Router, TypeScript, Tailwind CSS, Motion, Lucide React, and next-intl. Plan to use Supabase for the database, authentication, and storage in later phases. Keep the public content structured for a future editable admin panel.

Public routes use `/{locale}` prefixes for Uzbek (`uz`), Russian (`ru`), and English (`en`). Keep the default language configurable.

| Page | Route |
| --- | --- |
| Home | `/{locale}` |
| Works | `/{locale}/works` |
| Services | `/{locale}/services` |
| Pricing | `/{locale}/pricing` |
| Process | `/{locale}/process` |
| About | `/{locale}/about` |
| FAQ | `/{locale}/faq` |
| Contact | `/{locale}/contact` |
| Private Admin | Future `/admin` area |

## Creative features

- Cinematic BOOT intro and interactive homepage
- Lightweight 3D elements throughout the site
- Creative 3D Reels portfolio
- Smooth rotating 3D pricing carousel
- Advanced scroll animation
- Dark and light themes
- Three languages and responsive layouts
- Editable admin panel in a later phase

## Phase 1 scope

1. Inspect the current directory and preserve any existing DINAMI.VS project.
2. Initialize the project only if absent, then install and configure the core dependencies.
3. Set up a scalable folder structure, colors, typography, and global styles.
4. Prepare all public routes with working basic navigation and centralized, typed initial site data.
5. Record the requirements and source URLs in this brief. Add persistent instructions in `AGENTS.md` and phase tracking in `PROGRESS.md`.
6. Run TypeScript, lint, and the production build. Fix errors and record verification.
7. Stop after Phase 1. Detailed pages, BOOT, advanced motion, 3D effects, and admin functionality belong to later phases.
