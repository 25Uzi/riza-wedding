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

## Verify and build

```bash
npm test
npm run build
```

The production-ready static files are written to `dist/`.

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
4. Replace `/social-preview.jpg` in the `og:image` tag with the final absolute production URL so WhatsApp reliably renders the preview.
