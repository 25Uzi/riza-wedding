# Deploy Riza & Ajil's Invitation to Vercel

## 1. Open Terminal in the project

```bash
cd "/Users/uzi/Library/Mobile Documents/com~apple~CloudDocs/Riza wedding/interactive-card"
```

## 2. Verify the final build

```bash
npm install
npm test
npm run build
```

## 3. Create the Vercel project

```bash
npx vercel
```

The CLI will open a login flow if this Mac is not already connected to Vercel. Use these answers when asked:

- Set up and deploy: Yes
- Scope: your preferred Vercel account
- Link to an existing project: No
- Project name: `riza-ajil-wedding`
- Directory: `./`
- Override settings: No

`vercel.json` already defines Vite, the build command, output directory, privacy headers, and caching.

## 4. Review the preview deployment

Open the generated `vercel.app` URL and verify:

- The wax seal opens the invitation.
- All three event cards appear.
- Map buttons open the correct venue.
- Calendar downloads work.
- RSVP opens the pre-filled WhatsApp message.
- The page works inside WhatsApp on iPhone and Android.

A personalized test link can be created without storing guest data:

```text
https://YOUR-PREVIEW-URL.vercel.app/?guest=The%20Rahman%20Family
```

Use these event-specific links when a guest is not invited to every celebration:

```text
https://YOUR-PREVIEW-URL.vercel.app/mehendi/
https://YOUR-PREVIEW-URL.vercel.app/nikkah/
https://YOUR-PREVIEW-URL.vercel.app/reception/
```

For combinations, use:

```text
https://YOUR-PREVIEW-URL.vercel.app/?event=nikkah,reception
```

Add `?guest=...` to a single-event route or `&guest=...` after an event combination.

## 5. Publish production

```bash
npx vercel --prod
```

Vercel will return the final production URL.

## 6. Make the WhatsApp preview reliable

After the production URL is known, edit `index.html` and change:

```html
<meta property="og:image" content="/social-preview.jpg" />
```

to an absolute address:

```html
<meta property="og:image" content="https://YOUR-FINAL-DOMAIN/social-preview.jpg" />
```

Then run `npx vercel --prod` once more. WhatsApp and other social crawlers are most reliable with an absolute Open Graph image URL.

## 7. Optional custom domain

In Vercel, open Project → Settings → Domains and add a domain such as:

```text
invite.rizaandajil.com
```

Vercel will show the DNS record that must be added at the domain registrar.

## Privacy posture

- Search engines are blocked using `robots.txt`, HTML metadata, and `X-Robots-Tag`.
- There are no analytics, cookies, guest databases, or tracking pixels.
- RSVP information is not submitted to Vercel; it becomes a pre-filled WhatsApp message.
- Anyone possessing the URL can still open it. An unlisted URL reduces discovery but is not authentication.

## WhatsApp message template

```text
بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ

With the blessings of our families, we warmly invite you to celebrate the wedding of Riza Mariyam and Ajil Muhammed.

Please open your invitation here:
https://YOUR-FINAL-DOMAIN/?guest=GUEST_NAME

Mehendi — 15 August 2026
Nikkah & Reception — 16 August 2026

We look forward to celebrating with you.
With warm regards,
Family & Friends
```
