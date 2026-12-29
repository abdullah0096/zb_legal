# Adv. Saqlain Shoeb Shaikh — website

Static site (HTML + CSS + vanilla JS). No build step, no dependencies.

    cd saqlain-shaikh && python3 -m http.server 8000

Built from the ZB Legal Solutions site in the parent folder (same structure,
progressive-enhancement approach and form-validation patterns), with new
content from the Canva portfolio at `ibex-r10j54.my.canva.site/saqlainshaikh`
and a tax section modelled on the ClearTax "CA for ITR filing" page.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Hero slider (5 slides, each with an animated document card over the portrait), statute ticker, credentials register, approach, practice index, interactive tax-situation tabs, engagement process, sample work formats, contact |
| `practice.html` | The eight practice areas: scope, what to bring, laws engaged. Sticky contents with scroll-spy |
| `tax.html` | ClearTax-style services page: services table, ITR form guide, process, interactive and printable document checklist, notices table, FAQ |
| `profile.html` | About, experience, education and credentials |
| `contact.html` | Enquiry form (composes an email), direct contact details, short FAQ |
| `404.html` | Not-found page |

## Design

Direction comes from `nextlevelbuilder/ui-ux-pro-max-skill`:

- `data/products.csv` and `data/ui-reasoning.csv`, row 40 **Legal Services**:
  Trust & Authority + Minimal, Accessible & Ethical + Swiss; navy with a warm
  accent; credentials must be visible; avoid outdated design and purple/pink
  gradients.
- `data/motion.csv` for all motion: scroll reveal (rows 4–5: 14px / 520ms,
  80ms stagger capped at 8), slide entrance (rows 5 & 9: 620ms expo.out,
  70ms per line) and exit (row 10: 220ms), and the row 17 rules for
  continuous motion.

**Mobile first.** Every base rule in `styles.css` is the phone layout, and
wider layouts are added only with `min-width` queries at 560px (two-up
forms and contact rows), 720px (real tables, two-column lists, side-by-side
hero), 960px (12-column grid, inline nav) and 1120px. Hover-only effects sit
inside `@media (hover: hover)` so they don't stick on touch screens. On phones
and tablets:

- A **contact dock** (Call / WhatsApp / Enquire) is fixed to the bottom of
  every page. It slides away while a text field has focus, so it never covers
  the keyboard, and it is hidden from 960px.
- The **menu** opens as a full-screen sheet and locks page scroll.
- The **practice contents** become a sticky, swipeable strip under the
  masthead. The current area is underlined and scrolled into view.
- **Tables** (tax services, notices) reflow into stacked records, labelled
  from each cell's `data-label`. Keep those attributes when editing rows.
- **Sample work** is a swipe row with the next sheet peeking in.
- Tap targets are at least 44px, and form inputs are 16px so iOS doesn't zoom
  in on focus.

There are no inline layout styles, because they would override the media
queries. Use the helpers instead: `cols--end`, `to-end`, `self-end`,
`start-9`, `actions--end` (all apply from 960px only).

**Hero slider** (`[data-slider]` in `index.html`, `initSlider` in `site.js`).
Five slides: profile, research, DRT, tax, data protection. Each slide has a
matching card over the portrait whose contents animate in: memo lines draw,
the SARFAESI timeline grows, checklist ticks land, data-map rows slide in.
It advances every 7s with a progress bar, and has prev/next/pause buttons,
arrow keys and touch swipe. Rotation pauses on hover, on keyboard focus, when
offscreen and when the tab is hidden. Under reduced motion it never
auto-advances. Without JS only the first slide shows. To change the timing,
edit `DURATION`. To add a slide, add a `.slide`, a `.slider__bar` and a
`.hero-card` in the same position.

**Statute ticker** (`[data-ticker]`). It scrolls slowly, pauses on hover,
offscreen and in background tabs, and is static under reduced motion.

The brief was that the site should not look machine-made, so these choices
are deliberate:

- **Document-like, not template-like.** Paper ground, ink type, hairline rules,
  square corners. Practice areas are a ruled index, not icon cards. Steps use
  roman numerals on a rule, not numbered badges.
- **The name is the headline.** No slogan hero, no gradient, no glow.
- **One real photograph.** The Canva portrait is blended into the paper
  (`mix-blend-mode: multiply`) so its studio-white background disappears. The
  Canva page's neon-blue 3D renders were left out on purpose: they are the
  stock "AI" look the brief asked to avoid.
- **Sample work is drawn in CSS as document specimens** (notice, memo,
  compliance roadmap), not shown as illustrations.
- **No counters, testimonials, star ratings or cookie banner.** There
  are no real figures or reviews to show, and the site sets no cookies.
  `localStorage` holds only the checklist ticks.
- Type: Newsreader (serif, optical sizes) with IBM Plex Sans, deliberately not
  the Playfair + Inter pairing used on the parent site.

All tokens are at the top of `assets/css/styles.css`.

## Before launch: required

1. **WhatsApp.** `contact.html` and the mobile contact dock on every page
   link to `wa.me/918149506002`. If the number is not on WhatsApp, remove
   the contact-page row and the dock link (the dock then needs
   `grid-template-columns: 1fr 1.25fr` in `.dock`).
2. **Form backend.** `#enquiry` opens the visitor's mail app with the message
   filled in (`data-compose="mail"`). To receive submissions directly instead,
   point `action` at Formspree, Netlify Forms or your own endpoint, and remove
   `enctype` and `data-compose`. Instructions are in the comment above the form.
3. **Bar Council enrolment** number and year are not shown anywhere. Add a row
   to the credentials list in `profile.html` (there is a comment marking the
   spot).
4. **Earlier roles.** The Canva page had a placeholder for these. Add them to
   the timeline in `profile.html` (template in the comment), or leave as is.
5. **Domain.** No canonical tags or sitemap are set because the domain is not
   known. Once it is, add `<link rel="canonical">` to each page, make the
   `og:image` URLs absolute, and add a `sitemap.xml`.
6. **404 paths** are relative. If the host serves `404.html` for nested URLs,
   change its links and asset paths to root-relative (`/assets/...`).
7. **Copy review by the advocate.** Bar Council of India Rule 36 restricts
   advertising. These statements describe working practice and were written
   for this site rather than taken from the Canva page, so they need to be
   confirmed:
   - "fixed fee, confirmed in writing" (`tax.html` services intro and FAQ, and step iii on the home page)
   - "Approach" paragraphs on the home and profile pages
   - "Can we meet online?" on the contact page

   Tax content reflects the position as of December 2026 (Income-tax Act,
   2025 in force from 1 April 2026; ITR eligibility as notified for recent
   years). Recheck the ITR form guide each filing season.

## Verified

Checked with Playwright/Chromium at 320, 390, 768, 1024 and 1440px wide
(touch emulation below 960px):

- zero console errors and no horizontal overflow on all six pages at every width
- dock shown below 960px and hidden above; menu locks scroll; contents strip
  sticks under the masthead and anchors land below it; tables stack on
  phones; inputs are 16px; no standalone control under 44px tall
- tabs work by click and arrow keys
- the mobile menu opens and closes, including with Esc
- the form blocks empty submits, focuses the first invalid field, preselects
  the topic from `?topic=` and shows the status line
- checklist ticks survive a reload and clear correctly
