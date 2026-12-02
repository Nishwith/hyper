# Hyperdrive X Media design system

Audited 30 November 2026. The live homepage and enquiry route were inspected in a browser. The review checked source markup, computed CSS, asset sizes, responsive behavior and the original form’s submit handler. [Homepage](https://hyperdrivexmedia.com/) · [Enquiry](https://hyperdrivexmedia.com/enquire/)

## Original design

| Element | Observed implementation |
| --- | --- |
| Background | Navy `#070B1F`, secondary `#0D1230`, deep violet-navy `#121842` |
| Typography color | Paper `#F3F5FF`, body `#B9BFE0`, muted `#8E95BD`, lavender `#A585FF` |
| Accent | 115° gradient from `#2E6BFF` to `#8B5CFF`. Buttons use diagonal cut corners. |
| Display | Space Grotesk, usually 700, tightly tracked. Outlined phrases use a transparent fill and a light 1–2 px stroke. Gradient fill marks focal words. |
| Text | Inter, body 18 px on the original homepage. Uppercase, tracked eyebrow labels with a short gradient rule. |
| Brand assets | Original 120-unit X vector mark and text lockup. Original cover images for nine Instagram posts and two 1,000 px-wide founder portraits. |
| Home layout | Fixed navigation, typographic hero, duplicated marquee, manifesto and statistics, six services, Instagram portfolio, client names, two founders, four-stage process, contact, footer |
| Original motion | 34-second transform loop for marquee, viewport reveal transitions, media hover zoom and sticky header styling on scroll |
| Enquiry styling | Separate navy palette starting at `#070A1B`, blue `#286BFF`, purple `#8757FF`, Inter and centered introductory content |

### Responsive and interaction findings

- The original hero uses `min-height: 92vh`, fixed 150 px top and 90 px bottom padding, and a heading up to 168 px. With the narrow heading width, its opening line can wrap at large sizes. At 1366 × 768 the main CTA starts below the fold. At 1440 × 900 it fits near the bottom and the marquee is below the first view.
- Below 900 px the original hides desktop section navigation without a replacement. The portrait layout carries generous space above and below the hero copy.
- The original homepage applies `overflow-x: hidden` to the body. The audit checked document width and headline geometry separately because a contained document can still clip its content. Its giant footer treatment and fixed-width mobile portfolio items are components worth checking independently from document overflow.
- The six service cells use 330 px minimum heights on desktop and 260 px on mobile. Large shared section padding and an 860 px collapse of the stacked-image founder layout lengthen the journey between content blocks.
- Portfolio links use local covers and open posts or reels on Instagram. The rail scrolls and snaps. It lacks previous and next controls and a position readout. The same 9:16 cover crop is applied to landscape imagery.
- A fixed WhatsApp CTA and Netlify HUD share the lower-right corner. They visually overlap in the audited browser. The sample positions the WhatsApp shortcut as a fixed overlay with the same cut-corner button styling as Enquire now.
- The source form exposes all three question groups simultaneously. The browser posts to FormSubmit’s email endpoint, optionally calls a Make webhook when configured, and prepares a WhatsApp message containing the answers. The checked source had an empty Make webhook. It catches failed requests and reports that the enquiry is ready before redirecting to WhatsApp. The audit read the HTML and JavaScript without submitting an enquiry.

## Refinement

**Visual thesis.** Navy and paper typography frame a blue-violet production workflow drawn with fine technical lines, precise interfaces, and a recurring coastal scene.

**Content plan.** Keep the source sequence and names. Introduce the agency, explain its approach and services, show work and the people behind it, describe the process, then offer contact and the enquiry route.

**Interaction thesis.** The X extends into the script frame. Shared outlines connect writing, shooting, editing, publishing and audience reach, while individual tools move within each scene. The marquee, portrait shift and hover responses continue elsewhere.

The hero reserves space for the navigation and marquee with `100svh`. The SVG sits to the right above 900 px and has its own row at smaller widths. Two shared paths morph the document and its storyboard into the camera body and viewfinder, through the editing workstation, into the portrait screen, and finally into the audience diagram. The same scene recurs as a storyboard, camera preview, timeline footage, and vertical post. The Reach diagram uses abstract signals without numerical claims. Its final transition briefly forms the branded X.

The stage controls support manual selection and pause. The timeline and SVG details stop while the graphic is offscreen, while the tab is hidden, or when paused. Reduced motion disables autoplay and keeps manual selection available.

Services use the original contiguous grid, editorial labels and oversized 01–06 figures. An inset rule expands and the numbers gain a partial gradient fill on hover. Founder cards preserve the 4:5 frames and original portraits, with fine corner rules, a slow zoom and a navy overlay beneath the text. The closing section uses a large X, a two-line headline and an accent rule to give the enquiry and WhatsApp actions a clear place above the original contacts.

The 2.1-second opening traces the original X mark at the centre of the viewport. Its arms lengthen into sampled segments of the rendered Script document, with the storyboard and technical guides following before the homepage appears. The sequence runs once per tab session and skips for reduced motion, deep links and unavailable session storage. Escape and a timeout release the overlay.

Portfolio covers retain their 9:16 frames and native scroll-snap rail with touch, buttons and keyboard input. Navigation collapses at 860 px and enquiry fields move to a single column at 560 px. Focusing the marquee and pressing Space toggles its motion. Reduced-motion mode offers a static, manually scrollable ticker and still artwork. The fixed WhatsApp link uses safe-area insets and occupies no layout space. The enquiry page preserves the source questions, choices and consent, with the visible field set limited to the current step. [WhatsApp glyph source](https://icons.getbootstrap.com/icons/whatsapp/)
