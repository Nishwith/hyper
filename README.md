# Hyperdrive X Media

A private sample refinement of the Hyperdrive X Media website. React, Vite and TypeScript serve two statically rendered pages, with Node.js TypeScript functions for enquiry delivery on Netlify.

- [Design audit and design system](DESIGN.md)
- [Testing report and screenshots](qa/TESTING.md)
- [Environment variable template](.env.example)

## Run locally

Use Node.js 24 LTS and npm.

```sh
npm ci
npm run dev
```

Open the Local URL printed by Vite. The home page is at `/` and the project enquiry is at `/enquire/`. Vite runs the shared request handler in demo mode, including validation and the full submission UI. Demo mode neither saves answers nor sends messages. It makes no calls to Google, Resend or Turnstile.

```sh
npm test
npm run build
npm run preview
```

The production HTML is generated at build time and hydrated in the browser. The preview server also runs the demo API. In a second terminal, run `npm run test:browser` to reproduce the screenshots and browser checks. The harness uses installed Chrome by default, requires internet access for public reference images, and only posts to the loopback preview. Use `HXM_CHROME_CHANNEL=msedge` for Edge or set `HXM_TEST_URL` to an alternate loopback URL.

## Brand media

The sample uses the original public image URLs for the two founder photos and nine Instagram covers, plus the original X mark. The hero uses an original SVG animation that follows a piece of content from script to audience reach. The repository contains the logo mark and OFL-licensed fonts. The photo files and reel videos are served by the original site and Instagram. The written copy, founder descriptions and claims were sourced from the agency’s public site.

Before public release, obtain permission to use the mark and media, then host approved copies on your asset CDN or put them in `public/media/`. Set `VITE_MEDIA_BASE=/media` for local assets. Keep the original file paths relative to that base:

- `akhil-shaik.jpg` and `eshwar-bolegar.jpg`
- `ig/<instagram-post-code>.jpg` for the covers shown in `src/content.ts`

You can set `VITE_REFERENCE_MEDIA=off` to hide external photography when an approved base is unavailable. The site retains the portfolio links and founder profiles. For a public deployment set `SITE_OG_IMAGE` to the HTTPS URL of the approved sharing image. The preview references the original agency cover by default. Use an image with the source aspect ratio of 1200 × 630.

## Deploy a Netlify demo

Import this repository into Netlify as a new project. Netlify uses the checked-in configuration for the Node version, build command, publish directory, function directory, API rewrite and response headers. Leave live variables unset, or set `ENQUIRY_MODE=demo`. Preview deployments and the local development server remain in demo mode. The generated pages use `noindex,nofollow` by default. Use Netlify access controls if the demo is hosted privately.

To exercise the Netlify adapter locally, run `npm run build` and then `npx netlify-cli dev` from the repository root, with any separate Vite preview stopped. Browse the URL Netlify prints, typically port 8888. It serves the built assets with the checked-in security headers. For hot reload without Netlify, run `npm run dev` directly.

## Configure an approved live deployment

1. Enable Google Sheets API in a Google Cloud project. Create a service account and share the lead spreadsheet with its email as an Editor. Create the target tab and paste this header in A1:

   ```csv
   Submission ID,Received (UTC),Name,Business,WhatsApp,Email,Instagram,Industry,Services,Challenge,Reels per month,Monthly budget,Timeline,Additional notes,Contact consent
   ```

2. Verify an authorized sending domain in Resend. Create an API key and set the sender and admin mailbox. Customer acknowledgements use the visitor’s provided email. Set the admin inbox to a mailbox you control during any separately authorized integration test.
3. Create a Cloudflare Turnstile widget for the exact production hostname and provide both keys. The server checks the verified hostname and the `enquiry` action.
4. In Netlify project environment variables, set the Functions-scoped values from [.env.example](.env.example) in the Production context only. Set `SITE_ORIGIN` to the exact HTTPS origin and redirect other public aliases to it. Keep the Google private key as PEM with real newlines or literal `\n` escapes. Use `ENQUIRY_MODE=live` only on the current published production deployment.
5. For the approved public website, set the Builds-scoped values `SITE_PUBLIC=true`, `SITE_ORIGIN` and `SITE_OG_IMAGE`. Configure the approved media base and redeploy. This enables indexing and adds canonical and Open Graph URLs for both pages.
6. For optional WhatsApp follow-up, set `WHATSAPP_NUMBER` to a confirmed international number using digits only. The success screen offers a click-to-chat link with the enquiry reference alone. Visitors choose whether to open it.

The persistent WhatsApp contact and the closing contact button are ordinary outbound links to the agency’s specified chat URL. They are available on the local demo and require the visitor to initiate any chat.

The function configuration endpoint exposes only the public Turnstile key in live mode. Provider secrets stay in Functions-scoped environment variables. No credential has a `VITE_` prefix.

## Delivery and recovery

The live endpoint validates every field and verifies Turnstile before reserving a submission. Netlify Blobs uses conditional writes and a delivery lease to serialize retries. Google Sheets stores the lead ID with the lead and uses raw cells, so answers typed with a leading equals sign remain literal. On an ambiguous Sheets response, a retry checks column A for the submission ID before appending. Resend sends the admin notification and customer acknowledgement with distinct, stable idempotency keys.

The form confirms live receipt after the Sheets write. The scheduled function retries pending work every five minutes. At 23 hours it stops automatic retry inside Resend’s 24-hour idempotency window and logs the reference and delivery checkpoints for review. Successful and expired jobs remove the answer payload from the Blob record. The remaining record supports duplicate detection. The sheet remains the centralized lead store and should follow the agency’s access and retention practices.

Provider implementation references are available in the [Netlify Functions API](https://docs.netlify.com/build/functions/api/), [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/), [Google Sheets append API](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/append), [Turnstile verification guide](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) and [Resend idempotency guide](https://resend.com/docs/dashboard/emails/idempotency-keys).
