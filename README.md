# DINAMI.VS

The DINAMI.VS website uses the Next.js App Router. Public pages are available in Uzbek, Russian, and English.

## Run locally

Use Node.js 22.18 or newer. The local database uses Node's SQLite driver.

```sh
npm install
npm run dev
```

Open http://localhost:3000. The root URL redirects to the configured default locale, which is Uzbek initially. Copy `.env.example` to `.env.local` and change `DINAMI_DEFAULT_LOCALE` to `uz`, `ru`, or `en` to select another default.

```sh
npm run typecheck
npm run lint
npm run build
npm start
```

- `src/app/[locale]` contains public App Router entry points. The section route is restricted to the listed public pages.
- `src/i18n` contains translations and next-intl configuration.
- `src/data` contains the typed business information and route list.
- `src/components` contains the site shell and shared public page content.
- `src/app/globals.css` contains Tailwind and the shared design tokens. The site follows the system color theme.

## Local database and admin

```sh
npm run db:migrate
npm run db:seed
```

The local database defaults to `.data/dinami.sqlite`. `DINAMI_DATABASE_PATH` overrides it with a private path. The database and its sidecar files are ignored by Git. Seed records are based on the confirmed business information and the current UZ, RU, and EN copy. Rerunning the seed preserves existing records. Without a database file, the public site serves the checked-in initial data and admin sign-in is unavailable.

The one-time operator command is `npm run admin:create -- <admin-email>`. It prompts for a password without echo and refuses to create a second account. Password input is also supported through standard input with `--password-stdin` for a trusted secret manager. Sign in at `/admin/login` with that email and password.

### Editing the site

- **Portfolio:** open a Reel or choose **Add a Reel**. Edit the URL, preview it on Instagram, enter localized copy, set the display position, and choose whether it appears publicly. Choose a new cover to upload or replace an image. Select **Remove the current cover** to clear it. **Remove item** requires confirmation and archives the Reel. Archived Reels can be restored.
- **Pricing:** open a package, change the USD amount, localized copy, position, or visibility, and select **Save package**. A blank localized name uses the built-in label.
- **Services:** add or edit localized cards, position them, hide them, or archive and restore them.
- **Website content**, **FAQ**, **Team**, and **Settings:** edit localized page headings and copy, SEO, buttons, process steps, answers, studio description, team counts, statistics, and the Instagram contact. Public changes publish on save.

Covers accept still JPEG, PNG, and WebP files up to 5 MiB and 4096 pixels per side, with a decoded limit of 16 million pixels. They are re-encoded as WebP. Photo files live in a private `covers` directory next to the database unless `DINAMI_MEDIA_PATH` points to another private directory. Back up the SQLite file and its covers together.

Sessions expire after 12 hours and the database stores only a hash of the session token. The production build sets the Secure cookie attribute. For any HTTPS deployment behind a proxy, set `DINAMI_ADMIN_ORIGIN` to the exact external origin. Keep SQLite and application secrets out of public directories and deployment artifacts.

## Production PostgreSQL

The SQLite database and local cover files are for local development. On Vercel, deploy with managed PostgreSQL such as Supabase for persistent data. Implement PostgreSQL repositories and migrations and provide a persistent object-storage implementation of the cover storage interface. Use a pooled runtime connection with a least-privileged application role and a direct migration connection if the provider requires one. Store the connection URLs and storage secrets in the deployment's server-only environment. Seed or import confirmed content, provision the initial admin securely in PostgreSQL, and verify session and media persistence across instances. Enable TLS and configure the public admin origin before exposing sign-in. [Vercel filesystem limits](https://vercel.com/docs/functions/runtimes#file-system-support) · [Vercel database connection pooling](https://vercel.com/kb/guide/connection-pooling-with-functions)

## Existing static prototype

Run `npm run prototype:build` and then `npm run preview`. Open http://127.0.0.1:4173. The existing source and original generated artwork remain available through this workflow. The prototype's concept studies are design experiments. The production portfolio comes from the five supplied Instagram Reels.

See [PROJECT_BRIEF.md](PROJECT_BRIEF.md) for requirements and [PROGRESS.md](PROGRESS.md) for verification status.
