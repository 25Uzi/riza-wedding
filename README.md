# Riza & Ajil — Interactive Wedding Invitation

A private, mobile-first invitation for the Mehendi, Nikkah, and Wedding Reception of Riza Mariyam and Ajil Muhammed.

## Preview locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite. To personalize the welcome, add a guest query parameter:

```text
?guest=The%20Rahman%20Family
```

The value is rendered only in the guest's browser and is not stored.

## Event-specific invitation links

Use a separate route for guests who are invited to only one event:

- Mehendi only: `/mehendi/`
- Nikkah only: `/nikkah/`
- Reception only: `/reception/`
- All three events: `/`

Each route has its own WhatsApp preview title, date, description, and image. The page renders only the selected event in its navigation, countdown, invitation card, calendar action, share message, and RSVP choices.

For selected combinations, use the `event` query parameter:

```text
/?event=nikkah,reception
/?event=mehendi,reception
```

Personalization works on every route:

```text
/mehendi/?guest=The%20Rahman%20Family
/?event=nikkah,reception&guest=The%20Rahman%20Family
```

These links control what the invitation displays; they are not passwords or access-control boundaries.

## Verify and build

```bash
npm test
npm run build
```

The production-ready static files are written to `dist/`. The canonical production URL is `https://www.rizaandajil.com`.

## Deploy to Vercel

The project includes `vercel.json`, `.vercelignore`, search-engine blocking, security headers, and production caching rules.

```bash
npx vercel
```

On the first run, sign in and accept the detected defaults:

- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`

Use the preview URL to test the invitation. When it is approved:

```bash
npx vercel --prod
```

Detailed steps are in `DEPLOY-TO-VERCEL.md`.

## Source-verified event details

- Mehendi: Saturday, 15 August 2026 at 6:00 PM
- Nikkah: Sunday, 16 August 2026 at 4:30 PM
- Reception: Sunday, 16 August 2026 from 6:00 PM to 9:00 PM
- Venue: Malabar Marina Convention Centre, Cheruvannur, Calicut
- RSVP / WhatsApp: +91 9947 000099

## Privacy

There are no analytics, cookies, or third-party trackers. RSVP submissions are stored in the private Supabase `wedding_rsvps` table for the wedding hosts, then the guest is directed to WhatsApp for confirmation. Public visitors can insert responses but cannot read, update, or delete the guest list.

The final website section also accepts private guest photographs and short videos. Originals are stored in the private `wedding-memories` bucket and metadata is recorded in `wedding_memories` with `pending` moderation status. Guests can upload but cannot list, read, update, or delete files or submissions. Gallery and social-media permission are separate, optional opt-ins.

## Activate private RSVP and memory storage

1. Open the Supabase SQL editor for project `xkegoutbradphuqusayh`.
2. Run `supabase/schema.sql` once.
3. Confirm the private `wedding-memories` bucket and `wedding_memories` table were created.
4. Submit a test RSVP through the website and verify it in Table Editor → `wedding_rsvps`.
5. Upload one clearly labelled test image through `/#memories` and verify both the private Storage object and `wedding_memories` row.
6. Delete the labelled test row and object through the authenticated dashboard.
7. Confirm anonymous REST reads of both tables fail and the private bucket cannot be listed or downloaded anonymously.

The browser and same-origin APIs use only the Supabase publishable key. Never add a Supabase secret/service-role key or database password to the Vite source, repository, or deployed client bundle.

Venue QR codes can point directly to the final section without showing the cinematic introduction:

```text
https://www.rizaandajil.com/mehendi/#memories
https://www.rizaandajil.com/nikkah/#memories
https://www.rizaandajil.com/reception/#memories
```

## Final-launch checklist

1. Family-proofread all names and lineage against the source PDFs.
2. Confirm that the RSVP number and map link are final.
3. Deploy and test inside WhatsApp, Instagram, iPhone Safari, and Android Chrome.
4. Verify the canonical custom-domain metadata and all four social previews through WhatsApp.
