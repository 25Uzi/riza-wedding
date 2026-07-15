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

The production-ready static files are written to `dist/`. The intended production domain is `https://rizaandajil.com` (the visible brand remains “Riza & Ajil”; domain names cannot contain `&`).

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
- Nikkah: Sunday, 16 August 2026 at 5:00 PM
- Reception: Sunday, 16 August 2026 at 6:00 PM
- Venue: Malabar Marina Convention Centre, Cheruvannur, Calicut
- RSVP: +91 9970 00099

## Privacy

There are no analytics, cookies, databases, or third-party trackers. RSVP details are converted into a pre-filled WhatsApp message and are not submitted to this website.

## Final-launch checklist

1. Family-proofread all names and lineage against the source PDFs.
2. Confirm that the RSVP number and map link are final.
3. Deploy and test inside WhatsApp, Instagram, iPhone Safari, and Android Chrome.
4. Connect `rizaandajil.com` to the Vercel project and verify all four absolute Open Graph URLs through WhatsApp.
