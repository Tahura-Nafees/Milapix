# Milapix

Find your event photos with a selfie. A photographer uploads the photos from an event, players open a link or scan a QR code, take one selfie, and see only the photos they appear in. They can unlock the clean (unwatermarked) versions.

**Live demo:** https://milapix.vercel.app/
The photographer area is password-protected. Message me for a demo login.

![Milapix home page](docs/screenshots/home-page.png)

> Demo built in a few days as a portfolio project. Payments are mocked, and the demo only uses photos of me or people who agreed to appear.

## What it does

**For players**

- Open an event from a link or QR code
- Give consent, then take a selfie with the browser camera
- See only the photos they appear in, with a watermark
- Unlock a photo (demo checkout) and download the clean version
- The selfie is deleted right after matching

**For photographers**

- Sign in, then manage events from a dashboard
- Create events (name, date, price per photo)
- Upload many photos at once; faces are detected automatically
- Share a link and a downloadable QR code
- View, delete and re-process photos, edit or delete an event

## Screenshots

| Guest page                                     | Selfie page                                      |
| ---------------------------------------------- | ------------------------------------------------ |
| ![Guest page](docs/screenshots/guest-page.png) | ![Selfie page](docs/screenshots/selfie-page.png) |

| Admin dashboard                                          | Admin manage page                                       |
| -------------------------------------------------------- | ------------------------------------------------------- |
| ![Admin dashboard](docs/screenshots/admin-dashboard.png) | ![Admin manage page](docs/screenshots/admin-manage.png) |

## Tech stack

| Area             | Tools                                         |
| ---------------- | --------------------------------------------- |
| Framework        | Next.js (App Router), React, TypeScript       |
| Styling          | Tailwind CSS v4                               |
| Database         | PostgreSQL on Neon, accessed with Prisma      |
| File storage     | Supabase Storage (private bucket)             |
| Face recognition | `@vladmandic/face-api` running in the browser |
| Images           | `sharp` (resize, watermark, strip metadata)   |
| QR codes         | `qrcode`                                      |
| Hosting          | Vercel                                        |
| CI               | GitHub Actions (lint and build on every push) |

## How the matching works

1. **Upload:** the photographer's browser resizes each photo, detects every face and turns each one into a 128-number embedding. The server stores a private clean copy and a 1000px watermarked preview, plus the embeddings.
2. **Selfie:** the player's browser captures one selfie and turns it into one embedding. The image itself never leaves the device.
3. **Match:** only the embedding is sent to the server. It is compared with each stored face using Euclidean distance, and photos under a threshold (default `0.6`, adjustable) count as matches. A photo with several faces uses its closest face.
4. **Unlock:** the server records the unlock and returns a short-lived download link for the clean original.

Doing face detection in the browser means the server needs no machine-learning runtime, and matching stays fast because embeddings are precomputed at upload time.

## Privacy and consent

Face data is biometric data, so the app is built to collect as little as possible.

- **Consent first.** The camera only starts after the player ticks a consent box that explains what happens.
- **Selfies are never uploaded or stored.** The captured image is cleared from memory after matching. Only a numeric embedding is sent for comparison, and it is not saved or logged.
- **Players only see their own matches.** The public event page does not show a gallery of everyone's photos.
- **Originals stay private.** Clean photos are in a private bucket and are only reachable through short-lived signed links, after unlocking. Public previews carry a watermark.
- **Metadata is removed.** Location and other EXIF data are stripped from stored photos.
- **Deletion works.** Deleting a photo or an event also deletes the stored files and the face embeddings.
- **Demo photos.** Only my own photos or photos of people who agreed to appear are used.

Before using this for real events, check the local rules on biometric data and photography consent.

## Run it locally

You need Node.js 20.9 or newer, a PostgreSQL database (I use a free Neon project) and a Supabase project.

```bash
git clone https://github.com/Tahura-Nafees/Milapix.git
cd Milapix
npm install
```

1. In Supabase, create a **private** storage bucket named `photos`.
2. Create `.env` (Prisma reads this one) and `.env.local`, using `.env.example` as a guide.
3. Create the tables and start the app:

```bash
npx prisma migrate dev
npm run dev
```

Open http://localhost:3000 and sign in at `/admin/login`.

### Environment variables

| Name                  | Purpose                                                  | File         |
| --------------------- | -------------------------------------------------------- | ------------ |
| `DATABASE_URL`        | PostgreSQL connection string                             | `.env`       |
| `ADMIN_PASSWORD`      | Photographer password (also signs the session cookie)    | `.env.local` |
| `SUPABASE_URL`        | Project base URL, for example `https://xxxx.supabase.co` | `.env.local` |
| `SUPABASE_SECRET_KEY` | Supabase secret key (server only, never exposed)         | `.env.local` |
| `SUPABASE_BUCKET`     | Bucket name, defaults to `photos`                        | `.env.local` |
| `MATCH_THRESHOLD`     | Optional, face distance threshold, defaults to `0.6`     | `.env.local` |

The face models are in `public/models` (from the `@vladmandic/face-api` project).

### Useful commands

```bash
npm run lint            # code checks
npm run build           # production build
npx prisma studio       # browse the database
```

## Project structure

```
src/
  app/
    page.tsx                      home page
    events/[shareCode]/           guest event page and /find (selfie flow)
    admin/                        login, dashboard, manage event
    api/                          events, photos, match, unlock, admin auth
  components/                     UI (selfie capture, photo grid, photo manager, popups)
  lib/                            browser helpers (face detection, image resize)
  server/                         database, storage, watermarking, matching, admin auth
prisma/schema.prisma              Event, Photo, Unlock models
```

## Known limitations

- **Payments are mocked.** The demo checkout always succeeds, and a real version would verify a payment (for example by webhook) before unlocking.
- **One shared admin password.** There are no photographer accounts yet, so every signed-in photographer sees every event.
- **Small faces in large group photos can be missed**, because the detector shrinks the image. Accuracy depends on lighting and photo quality, so the threshold may need tuning.
- **No rate limiting** on the match endpoint.
- **Unlocks are tied to the browser** through a stored device id, so clearing site data loses them.
- **Photos are capped at about 4 MB each** (they are resized in the browser first) because of serverless request limits.
- **Free-tier hosting:** the database and storage projects can be slow on the first request after being idle.
- The face library is an archived community fork of face-api.js. It works well for this project, and the code is isolated in one file (`src/lib/face.ts`) so it can be swapped.

## Roadmap

- Photographer sign-up with ownership of events
- Real payments
- Installable PWA, then an Android app
- Small thumbnails for faster galleries
- Rate limiting and configurable data retention

## Author

Built by **Tahura Nafees**, Software Engineer.  
GitHub: [@Tahura-Nafees](https://github.com/Tahura-Nafees)
