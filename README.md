# Arbab Zafar · Portfolio

Personal portfolio with a built-in admin CMS. One **Next.js 16 (TypeScript, App Router)** codebase does both the website and the backend; content, messages, uploaded files and the admin login are stored in **Netlify Blobs**. There is no external backend or database service.

Live: <https://arbab-zafar.netlify.app> · Admin: `/admin`

## Contents

1. [How it works](#1-how-it-works)
2. [Folder structure](#2-folder-structure)
3. [Local development](#3-local-development)
4. [Environment variables](#4-environment-variables)
5. [Deploy to Netlify](#5-deploy-to-netlify)
6. [Using the admin](#6-using-the-admin)
7. [Two-step login and account recovery](#7-two-step-login-and-account-recovery)
8. [Security model](#8-security-model)
9. [Data and backups](#9-data-and-backups)

## 1. How it works

- **Public site** (`/`, `/projects/<slug>`, `/playground`, `/cv`, and the same under `/de`): server-rendered React pages, prerendered and cached. English and German each have their own root layout, so `<html lang>`, titles, `hreflang` alternates and the sitemap are correct without client-side work.
- **Instant updates:** every admin save calls `revalidateTag('portfolio')` / `revalidatePath('/')`. Visitors get the new content on their next request; no rebuild is needed.
- **Admin** (`/admin/*`): client-rendered screens that talk to the site's own API routes (`/api/admin/*`, `/api/auth/*`). Every admin request requires a session that passed **password + authenticator code**.
- **Storage** (`src/server/store.ts`): Netlify Blobs stores `portfolio-content` (one JSON document with all content), `portfolio-messages`, `portfolio-files` (uploads, served from `/media/<key>`), `portfolio-auth` (admin account, sessions, notification settings) and `portfolio-limits` (rate limits). Locally the same data lives in `.data/`.
- **Maintenance mode:** visitors get a `noindex` holding page; the signed-in admin keeps seeing the real site (Next.js draft mode) with a banner.

## 2. Folder structure

```
src/
  app/                 Next.js routes
    (site-en)/         English pages (/, /projects/[slug], /playground, /cv, 404)
    (site-de)/de/      German pages
    (admin)/admin/     Admin screens (login + protected area)
    api/               contact, auth (login, two-step, reset), admin (data, upload, files…)
    media/[...key]/    Serves uploaded files
    _site/             Shared page logic, site shell, providers
    sitemap.ts, robots.ts
  server/              Backend: store (Blobs), content, adminDb, auth (TOTP, sessions), mail
  admin/               Admin UI (pages, form builder, editors)
  sections/ views/     Public page sections and page components
  components/          Shared UI (3D scenes, liquid glass, cursor, WhatsApp chat…)
  cv/                  CV generator (Modern, Lebenslauf, Europass)
  i18n/                English/German interface text + admin overrides
  content/             Default content (used for a brand-new site)
```

## 3. Local development

```bash
npm install
npm run dev            # http://localhost:3000, data in ./.data
```

- With no stored admin yet, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local`; the first sign-in creates the account and then asks you to set up an authenticator app.
- Development uses a built-in development auth secret. `next start` (production mode) requires `AUTH_SECRET`, or `ALLOW_DEV_AUTH_SECRET=1` for local testing only.
- `npm run typecheck`, `npm run lint` and `npm run build` must pass before deploying.

## 4. Environment variables

All variables are listed with comments in [`.env.example`](.env.example). The important ones:

| Variable | Required | Purpose |
| --- | --- | --- |
| `AUTH_SECRET` | yes | ≥ 32 random characters. Signs sessions and encrypts the authenticator keys. Changing it signs everyone out and invalidates enrolled authenticators. |
| `SITE_URL` | yes | Canonical URL for sitemap, canonical and `hreflang` tags. |
| `IP_HASH_SALT` | yes | Salt for the privacy-preserving rate-limit keys. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | first run only | Create the admin account when none exists. Remove `ADMIN_PASSWORD` afterwards. |
| `GMAIL_USER` + `GMAIL_APP_PASSWORD` (or `SMTP_*` / `RESEND_API_KEY`) | recommended | Email for contact notifications and password-reset links. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` | optional | Cloudflare Turnstile on the contact form. |

## 5. Deploy to Netlify

1. Connect the GitHub repository to the Netlify site. `netlify.toml` sets the build (`npm run build`) and Netlify runs Next.js on its official runtime automatically.
2. Add the environment variables from §4.
3. Push to `main`. Netlify Blobs needs no setup: the stores are created on first write.

## 6. Using the admin

Sign in at **`/admin`** with your password and the 6-digit code from your authenticator app. Changes are live for visitors as soon as you save.

| Task | Where |
| --- | --- |
| Projects and case studies (gallery, featured ⭐, published 👁, order) | **Projects** |
| Experience, skills, education | **Experience**, **Skills**, **Education** |
| Hero, about, socials (incl. WhatsApp number), German badge, CV details | **Profile** |
| Section headings, buttons, footer | **Website content** |
| Every other interface text, English and German | **Interface text** |
| Uploaded CV PDFs | **CV & documents** (the generated CV at `/cv` works without uploads) |
| Contact messages and email notifications | **Messages** |
| Titles, descriptions, keywords, social image | **SEO** |
| Colours, motion, 3D, sections, maintenance mode, backup authenticator | **Site settings** |

Each editor with translatable fields has an **English / Deutsch** tab; empty German fields fall back to English.

## 7. Two-step login and account recovery

- Sign-in always needs the password **and** a code from an authenticator app (Google Authenticator, Microsoft Authenticator, Authy, 1Password…). The server enforces this on every admin request.
- Add a **backup authenticator** (second phone or password manager) in **Site settings → Two-step login**.
- **Forgot the password:** use *forgot password?* on the login page (needs an email provider from §4). The reset also asks for a current authenticator code.
- **Lost every authenticator:** with the Netlify CLI linked to the site, delete the admin record and recreate it from the environment:

  ```bash
  netlify blobs:delete portfolio-auth admin
  # set ADMIN_EMAIL and ADMIN_PASSWORD in Netlify, sign in, set up a new authenticator,
  # then remove ADMIN_PASSWORD again
  ```

## 8. Security model

- **Admin access:** one admin account. Passwords are hashed with scrypt. Authenticator keys are encrypted with AES-256-GCM. Codes follow RFC 6238 and can't be reused.
- **Sessions:** httpOnly, `SameSite=Strict`, signed cookies backed by a server-side session record. A session ends after 2 h idle or 12 h at most, and its ID is renewed after the second factor.
- **Rate limits:** login, code checks, password resets and the contact form are rate-limited by a salted hash, never by the raw IP.
- **Request checks:** state-changing API routes check the request origin, and the admin data API accepts only whitelisted tables and columns.
- **Uploaded files** are served from `/media` with `nosniff` and a sandboxing CSP, so an uploaded SVG or PDF can't run scripts on the site.
- **Response headers:**
  - **CSP:** no third-party script origins. Static pages need `'unsafe-inline'` for Next.js's own bootstrap scripts, and script files carry SRI hashes.
  - **Other headers:** HSTS, `X-Frame-Options: DENY`, `nosniff`, a strict referrer policy and a restrictive permissions policy.

## 9. Data and backups

Everything lives in the Netlify Blobs stores listed in §1. To export a backup with the Netlify CLI:

```bash
netlify blobs:get portfolio-content portfolio > content-backup.json
netlify blobs:list portfolio-files          # uploaded files
netlify blobs:list portfolio-messages       # contact messages
```
