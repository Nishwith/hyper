# Hyperdrive X Media testing report

The production build was served locally using Vite Preview and inspected in Chrome 158 on Windows. Browser viewport dimensions are CSS pixels. Phone sizes used touch emulation. The live reference was inspected in the browser without posting to its enquiry form.

## Viewport captures

“Marquee bottom” measures the navigation, hero, journey controls and marquee together. The desktop opening fits within the listed viewport heights. The SVG scales independently from the headline and sits below the calls to action on tablet and mobile.

| Browser viewport | Live reference marquee bottom | Refined marquee bottom | Horizontal overflow | Captured viewport |
| --- | ---: | ---: | ---: | --- |
| 1920 × 1080 | 1282 px | 1080 px | 0 px | [Desktop](screenshots/home-1920x1080.jpg) |
| 1440 × 900 | 1070 px | 900 px | 0 px | [Desktop](screenshots/home-1440x900.jpg) |
| 1366 × 768 | 1048 px | 768 px | 0 px | [Laptop](screenshots/home-1366x768.jpg) |
| 1280 × 720 | 1016 px | 720 px | 0 px | [Laptop](screenshots/home-1280x720.jpg) |
| 1024 × 768 | 886 px | 768 px | 0 px | [Compact desktop](screenshots/home-1024x768.jpg) |
| 768 × 1024 | 1041 px | 1026 px | 0 px | [Tablet](screenshots/home-768x1024.jpg) |
| 430 × 932 | 956 px | 845 px | 0 px | [Mobile](screenshots/home-430x932.jpg) |
| 390 × 844 | 915 px | 806 px | 0 px | [Mobile](screenshots/home-390x844.jpg) |
| 360 × 800 | 965 px | 779 px | 0 px | [Compact mobile](screenshots/home-360x800.jpg) |
| 1366 × 640 | — | 640 px | 0 px | [Short laptop viewport](screenshots/home-1366x640.jpg) |
| 1280 × 600 | — | 600 px | 0 px | [Short laptop viewport](screenshots/home-1280x600.jpg) |

The measurements file records CTA positions, document heights, browser version, viewport results and the mobile timing sample. [Recorded measurements](measurements.json)

## Visual review

The opening and all five journey stages were reviewed in the production preview. The same illustrated scene appears in the storyboard, viewfinder, edit and post. Full-page captures retain the existing sections, founder photos and contact area.

- Full homepage [desktop](screenshots/home-full-1440.jpg) · [mobile](screenshots/home-full-390.jpg)
- [Opening recording](screenshots/hxm-opening.webp) and [full journey recording](screenshots/hero-motion.webp) show the rendered desktop sequence. [Five-stage review sheet](screenshots/journey-stages.jpg)
- Opening frame sequences were inspected at [1280 × 720 desktop](screenshots/opening-desktop-frames.jpg), [768 × 1024 tablet](screenshots/opening-tablet-frames.jpg) and [390 × 844 mobile](screenshots/opening-mobile-frames.jpg). The sequences show the centered X, the stroke transition into the Script document at each breakpoint, and the page and WhatsApp reveal.
- Services [desktop](screenshots/services-1440.jpg) · [mobile](screenshots/services-390.jpg)
- Founders [desktop](screenshots/founders-1440.jpg) · [mobile](screenshots/founders-390.jpg)
- Closing section [desktop](screenshots/closing-1440.jpg) · [mobile](screenshots/closing-390.jpg)
- Enquiry [desktop](screenshots/enquiry-full-1440.jpg) · [mobile](screenshots/enquiry-full-390.jpg) · [step two](screenshots/enquiry-step-2-390x844.jpg) · [demo success](screenshots/enquiry-success-390x844.jpg)
- Live reference [1440 × 900](screenshots/reference-1440x900.jpg) · [1366 × 768](screenshots/reference-1366x768.jpg) · [390 × 844](screenshots/reference-390x844.jpg)

## Interaction and accessibility

| Area | Verified |
| --- | --- |
| Layout | Both routes at the requested sizes and two shorter laptop viewports, no overlap between the journey and hero text or calls to action, six services in three, two or one columns, founder proportions, successful image decoding, and zero horizontal page overflow |
| WhatsApp | Visible text and icon, exact destination, new-tab target, fixed positioning and identical section bounds with the link present or removed on both routes. |
| Navigation | Hero and section links, skip-to-content focus, mobile menu disclosure, Tab sequence and Escape focus return |
| Motion | Camera focus ring rotation under 4× CPU throttling at 390 × 844, service number hover fill, a button-free marquee with keyboard pause and resume, and reduced-motion mode |
| Journey | Manual selection with pointer, touch emulation and keyboard, same bounds for every stage, the branded return to Script, manual pause, offscreen and inactive-tab pause, and static selection with reduced motion |
| Opening | Brand and reveal stages, stable hero geometry, once-per-tab-session behavior on refresh and internal navigation, reduced-motion bypass, and the timeout fallback when the application script fails to load |
| Portfolio | Previous and next, Left and Right, Home and End, edge button states, Instagram destination, and native touch swipe |
| Form | All three steps on desktop and mobile, required fields, validation, retained answers on Back, consent, pending and failure states, duplicate-click protection, same-ID retry, and a demo receipt |
| Accessibility | Zero axe violations in the tested WCAG 2.0/2.1 A and AA rules across the desktop and mobile homepage and the tested enquiry states |
| Backend | Eight existing backend tests passed. All browser submissions used synthetic data on the loopback demo endpoint. |

The measurements file includes a Chromium frame timing sample at 4× CPU throttling. Phone and tablet sizes were emulated. Live enquiry integrations stayed in demo mode throughout.

## Reproduction

```sh
npm ci
npm run build
npm test
npm run preview
```

Run `npm run test:browser` in a second terminal to reproduce the viewport matrix, screenshots, interactions and accessibility checks. [Setup and deployment](../README.md)

Run `node qa/opening.mjs` while preview is running on port 5175 to verify the opening and capture the three frame sequences. Set `HXM_TEST_URL` to use another local preview port. The script prints the capture directory.

Run `node qa/journey.mjs` on the same preview port to verify stage controls, pause behavior, and the loop, and to capture the desktop sequence.
