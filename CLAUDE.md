# Captience site

Single-page marketing site for Captience (AI-native content monetisation for creators).
Plain HTML, CSS and JavaScript: no framework, no bundler, no build step, no npm dependencies at runtime.
It must work when opened from any static host as-is.

## Hosting: GitHub Pages, custom domain

Served by GitHub Pages from `main` (repo root) at **https://joincaptience.com/** (the `CNAME` file at the repo root holds the domain; GitHub redirects `marcellonora.github.io/captience-site/` there). It also has to keep working under a subfolder (the github.io address, local tests), so:
- Every local path (links, scripts, stylesheets, fonts, images, `config.js` URLs) is **relative**: `css/styles.css`, `privacy.html`, `../assets/fonts/…` in CSS. Never start a local path with `/`.
- Exceptions that must be full URLs: `og:url`, `og:image`, `twitter:image` and `<link rel="canonical">` in `index.html`, and the canonical link in `privacy.html`. They use `https://joincaptience.com/`.
- `404.html` is shown by GitHub Pages at any missing address, at any depth, so relative paths can't work there on their own: an inline script in its `<head>` adds `<base href="/captience-site/">` when the path is under that folder, and `<base href="/">` otherwise (the custom domain). Its skip link is handled in `main.js` so it doesn't follow the base to the home page.
- Don't remove or rename `CNAME`: without it GitHub drops the custom domain.
- To test locally, serve the **parent** folder and open `/captience-site/`, with missing paths answered by `404.html`.

## Sources of truth

| What | Where | Rule |
|---|---|---|
| All visible text | `copy.md` | Use it **verbatim**: wording, capitalisation, punctuation, asterisks, number formats. Never paraphrase, "fix" or shorten. |
| Visual design | `reference/*.png` | Layout, colours, type and spacing only. **Never take text from the screenshots**: they show an older draft (see "Screenshot vs copy" below). |
| Logos | `assets/Captience-05-symbol.svg`, `assets/Captience-05-wordmark.svg` | `copy.md` calls them `logo-mark.svg` / `logo-wordmark.svg`; those files don't exist. Use the real filenames. Both are white (`#FFFFFF`) single-path SVGs. |
| Privacy policy text | `privacy-policy.md` | Rendered word for word in `privacy.html` (only formatting added: headings, lists, bold lead-ins, the email and ico.org.uk as links). Change the .md first, then mirror it. |
| Community images | `assets/skool/*.png` | 534×284 each (≈1.88:1). Alt text = the community name from `copy.md`. |

Where the screenshots and `copy.md` disagree, `copy.md` wins for content and for section order. The screenshots win only for look and feel.

## Section order (set in one place)

Order: **Home, What we do, Industry potential, Contact**.

It lives in exactly one place, an array at the top of `js/main.js`:

```js
const SECTION_ORDER = ['home', 'what-we-do', 'industry-potential', 'contact'];
```

- Each section is a `<section id="…" data-nav-label="…">` inside `<main>`. Ids must match the array.
- On load, `main.js` appends the sections to `<main>` in array order **and** builds the header nav from the same array (label from `data-nav-label`). Never hand-write the nav links or rely on HTML source order.
- To swap sections, edit the array and nothing else.
- Other pages with the header menu (`privacy.html`) build it from the same array as links to `index.html#<id>`, labelled from the id (`what-we-do` → "What we do"). So keep each id the lower-case, hyphenated form of its `data-nav-label`.
- Keep the HTML source order the same as the array so the page reads correctly without JS, but the array is authoritative.
- The screenshots show the nav as Home, Industry potential, What we do, Contact. That's out of date: follow the array.

Smooth scroll: `html { scroll-behavior: smooth; }`, turned off under `prefers-reduced-motion: reduce`. Give sections `scroll-margin-top` equal to the sticky header height. The active nav item (scroll-spy via `IntersectionObserver`) gets the underline shown in the screenshots.

In-page buttons from `copy.md`: Learn more → `#what-we-do`, Book a call → `#contact`, Contact us → `#contact`, footer Contact → `#contact`.

## File layout

```
index.html
css/styles.css          tokens at the top in :root, then base, layout, components
js/config.js            every external URL (LinkedIn, X, privacy page), applied to [data-link] elements;
                        the contact services (Calendly URL, Formspree endpoint, Turnstile SITE key);
                        and the Industry potential card data (communities array)
js/main.js              SECTION_ORDER, nav build, scroll-spy, reveal-on-scroll, contact form
assets/fonts/           self-hosted Nunito Sans (woff2) + OFL.txt
assets/icons/           inline-able SVG icons (arrows, service icons, social)
assets/…                existing logos and skool images (don't rename)
privacy.html            privacy policy (text from privacy-policy.md); same header, menu and footer as index.html
privacy-policy.md       source text of the privacy policy
404.html                "Page not found" page for GitHub Pages; same chrome, plus a <base> (see Hosting)
favicon.ico, assets/favicon.svg, assets/apple-touch-icon.png   symbol on the brand gradient
assets/og-image.png     1200×630 share image: wordmark on the brand gradient
reference/              design screenshots, not served/linked from the page
```

`.DS_Store` files are committed by mistake; don't add more (gitignore them).

## Design tokens (sampled from the screenshots)

Every colour below was sampled pixel-exact from `reference/*.png` (2160×1320). Put them in `:root` in `css/styles.css` and reference only the variables in the rest of the CSS. Don't introduce new colours without sampling or asking.

```css
:root {
  /* Page background: mostly left-to-right, darkest top-left, lightest bottom-right */
  --color-bg-start:      #152660; /* left */
  --color-bg-mid:        #1F398B; /* centre */
  --color-bg-end:        #2A48A7; /* right */
  --gradient-page: linear-gradient(105deg, var(--color-bg-start) 0%, var(--color-bg-mid) 52%, var(--color-bg-end) 100%);

  /* Chrome */
  --color-header-bg:     #172964;
  --color-header-border: #455999; /* 1px line under header */
  --color-footer-bg:     #15255E;
  --color-footer-border: #3F5498; /* 1px line above footer */
  --color-nav-indicator: #96ADFE; /* active nav underline; also selected-day ring */

  /* Surfaces */
  --color-surface:        rgb(26 52 126 / 0.9);  /* cards: industry and contact (sampled #1A337C–#1B357F) */
  --color-surface-raised: rgb(31 61 139 / 0.74); /* "What we do" rows (sampled #1D3882 left, #243F91 right) */
  --color-border:         #425CA5; /* card / row outline, 1px */
  --color-divider:        #475C98; /* horizontal rules inside cards */
  --color-divider-subtle: #3C5190; /* vertical rule between Members | Listed offer */

  /* Form controls */
  --color-input-bg:       #0E225E;
  --color-input-border:   #5066AE;
  --color-captcha-bg:     #102561;

  /* Accent */
  --color-accent:         #3963FF; /* primary buttons, selected calendar day */
  --color-accent-border:  #5E80FF; /* 1px edge on primary buttons */
  --color-button-ghost-border: #697AB3; /* secondary ("Book a call") outline */
  --color-day-available:  #233E8F; /* filled circle behind bookable dates */

  /* Text */
  --color-text:           #FFFFFF; /* headings, big numbers, card titles, button labels, form labels */
  --color-text-body:      #E0E8FF; /* paragraphs, subheading, footer text, notes */
  --color-text-nav:       #CDD9FE; /* inactive nav links */
  --color-text-nav-active:#EDF0FF;
  --color-text-muted:     #BBCAFA; /* small labels: Members, Listed offer, revenue label, footnote, "Calendly", unavailable dates */
  --color-text-mono:      #CAD6FF; /* service numbers 01–05 */
  --color-number-rule:    #5B73B9; /* short 1px rule under each service number */
  --color-text-weekday:   #AEBEF0; /* MON…SUN calendar labels */
  --color-icon:           #A7BCFF; /* line icons on the service rows */
  --color-error:          #FFB4C2; /* form errors: not in the screenshots, chosen for ≥4.5:1 on cards and inputs */
  --color-success:        #9CF0C6; /* form success message: same */
  --color-decoration:     #6C84D3; /* background grid + chart lines (use at low opacity) */
}
```

Notes on the samples:
- Cards are translucent over the backdrop: the same row is lighter than the page on the left and darker on the right. Colour and opacity were solved from samples inside and outside each card at both ends, giving the two `rgb(… / alpha)` surface tokens above.
- `#3F64FF` (selected date) is treated as `--color-accent`: the difference from `#3963FF` is anti-aliasing.
- The page background is one gradient across the whole viewport in every screenshot. Put it, plus the decorative grids, on a `position: fixed; inset: 0; z-index: -1` layer (not `background-attachment: fixed`, which breaks on iOS) so each section looks like its screenshot while scrolling.
- Decoration (built, in `.backdrop` in `index.html`): faint 24px square grids with "+" marks and a thin line chart with dots, top-right and bottom-left, as inline SVG with radial fade masks, `aria-hidden="true"`, in `--color-decoration` at low opacity. Purely decorative; dimmed further on mobile, where it sits behind the hero text.

## Typography

```css
:root {
  --font-sans: "Avenir Next", "Nunito Sans", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-mono: Menlo, ui-monospace, "SF Mono", Consolas, "Cascadia Mono", "Roboto Mono", "DejaVu Sans Mono", "Liberation Mono", monospace;
}
```

- `--font-sans` covers headings, body, nav and buttons. `--font-mono` is only for small details: service numbers (`01`–`05`), calendar weekday labels (`MON`…`SUN`), and the small `CAPTCHA` tag.
- **Nunito Sans is self-hosted** for Windows and Android, which don't have Avenir Next. Use the variable latin woff2 (weight axis 200–1000) in `assets/fonts/`, from Google Fonts or Fontsource, and commit `OFL.txt` next to it.
  ```css
  @font-face {
    font-family: "Nunito Sans";
    src: local("Nunito Sans"), url("../assets/fonts/nunito-sans-latin-wght-normal.woff2") format("woff2");
    font-weight: 200 1000;
    font-style: normal;
    font-display: swap;
  }
  ```
  **Don't `<link rel="preload">` it.** Browsers fetch a web font only when the stack falls through to it, so Mac/iOS visitors (who have Avenir Next) never download it. A preload would force that download for everyone.
- No Google Fonts `<link>` and no third-party font CDN.
- Weight: the screenshots use **Avenir Next Bold (700) for everything**: headings, body, nav, buttons, labels (verified by rendering each weight against the reference). Use the tokens `--weight-text` and `--weight-heading`, never a literal weight.
- Nunito Sans 700 looks lighter than Avenir Next Bold; Nunito 800 matches it. An inline script in `<head>` adds `no-avenir` to `<html>` when Avenir Next isn't installed (canvas text-width check), and `:root.no-avenir` sets both weight tokens to 800. Keep using the tokens so this keeps working.
- Large headings: tracking `--tracking-tight` (`-0.06em`). Body text has normal tracking.
- Measured at 1440 wide (Avenir Next): hero title 89px / line-height 0.94; hero sub-tagline 25.3px / 1.33; hero body 18px / 1.48; nav and buttons 15px; footer 14px; footnote 14px; section titles about 70px.
- Check both fonts (`document.documentElement.classList.add('no-avenir')` and set `--font-sans` to `"Nunito Sans", sans-serif` in devtools) so line breaks in the hero and card titles still work.

## Layout notes from the screenshots

The screenshots are 2160×1320. The proportions fit a 1440-wide viewport at 1.5×: divide screenshot pixels by 1.5 for approximate CSS px. Treat these as starting points, not a spec:
- Content column: about 1284px max, with a gutter of about 78px at 1440.
- Header: about 75px, sticky. Symbol logo left, nav centred, 1px bottom border, active item underlined in `--color-nav-indicator`.
- Hero (built): centred stack: wordmark SVG, tagline as `<h1>` (huge, two lines), sub-tagline, body, two buttons (primary filled "Learn more ↓", ghost outline "Book a call ↗"), then the footnote in `--color-text-muted`. Fills the viewport under the header; its bottom padding is larger than its top so the block sits where it does in `01-home.png` (which has the footer in view).
- Section headings: large, left-aligned, `<h2>`.
- What we do (built): five full-width bordered rows. Menlo number with a short rule under it on the left, title + text in the middle, 30px line icon on the right (stroke 1.5, `--color-icon`). Icons: 01 magnifier, 02 2×2 grid, 03 funnel, 04 two people (drawn to match; not in the screenshot), 05 rising chart. Then the "Contact us ↗" primary button. Below 640px, number and icon share the top row and the text goes underneath.
- Industry potential (built): heading, subheading, then the method note and disclaimer **above** the cards (the user's choice: easier to see than below them as in `02-results.png`), then cards: 4 in a row from 1280px, 2 from 640px, 1 below. Card: image, name, divider, Members | Listed offer, divider, revenue label + big number. The name block grows so dividers line up across a row.
- Card data lives only in `CAPTIENCE_CONFIG.communities` (`js/config.js`): name, image, `members` (plain number, as Skool shows it: 27.9k → 27900), `monthlyPrice`. `main.js` renders cards from the `<template id="community-card">` in `index.html` (labels stay in the HTML) and computes revenue = members × monthlyPrice. Members are shown Skool-style (989, 2k, 8.4k, 27.9k). Never hard-code a revenue figure.
- Revenue count-up: each card's revenue counts from $0 to its final figure once, the first time it is fully in view (1.2s, ease-out cubic, cards entering together start 120ms apart; `COUNT_MS` / `COUNT_STAGGER_MS` in `main.js`). `renderRevenue()` writes the figure three times: a `.visually-hidden` copy for screen readers, an invisible `.count__sizer` that reserves the final width, and the visible `aria-hidden` `.count__live` that animates (tabular numerals, so nothing shifts). The live copy holds the final figure until the count starts, so reduced motion, no IntersectionObserver or a script error all leave the right number on screen; a safety timer also sets the final figure if animation frames stall. Calendly and Turnstile loading waits until any running count-up has finished (`afterCountUps`), so their scripts don't make it stutter.
- Reveal: every `.reveal` element fades/slides in when it enters the viewport. Elements entering together are staggered 80ms apart in document order (capped at 8 steps); an inline `--reveal-delay` (hero) wins. All of it is off under `prefers-reduced-motion: reduce`.
- Contact (built): two cards side by side from 1100px (588:676, as in the screenshot), stacked below. "Book a call" with the Calendly embed; the email form with Name + Email on one row (from 560px), then Phone number, Message, consent checkbox + Privacy Policy link (opens in a new tab so the form isn't lost), then Turnstile and Send message on one row (wrapping on phones, where the button goes full width and Turnstile uses its compact size).
- Footer (same markup on `index.html`, `privacy.html` and `404.html`; keep them in sync): about 84px tall. Left: the symbol logo (46px, decorative `alt=""`) next to "Captience © 2026". Right: LinkedIn icon, X icon (new tab), then "Contact" (`#contact` on the home page, `index.html#contact` elsewhere) and "Privacy Policy" (`data-link="privacy"`, same tab; `aria-current="page"` on the privacy page). Below 600px the links move to a second row.
- Radii: cards about 10–12px, buttons and inputs about 4–6px. Arrows and icons are SVG, not text glyphs.
- Must be responsive down to 360px wide. On mobile the nav collapses (a simple disclosure menu with no library).

## Screenshot vs copy: known differences (follow copy.md)

- Hero footnote: use `*Commercial terms are agreed with each creator.` (not "Deals may be negotiated differently").
- What we do has **five** items titled Audience research, Product development, Sales funnel creation, Lead management, Post-launch continuation. The screenshot has four with different titles. Item 04 (Lead management) needs its own icon in the same line style (e.g. people/target). The screenshot's icons map to 01 search, 02 grid, 03 funnel, 05 trending chart.
- Industry cards: the revenue label is `Theoretical monthly revenue` (not "Estimated monthly recurring revenue"). The subheading ends with a single `*` (not `**`). The method note and disclaimer use the copy.md wording.
- The contact form has a consent checkbox (`I agree to be contacted about my enquiry.` with a Privacy Policy link) that isn't in the screenshot. Style it to match the inputs.
- Nav order differs (see Section order).

## Contact section behaviour

- **Config**: `CAPTIENCE_CONFIG.contact` in `js/config.js` holds the live Calendly URL, Formspree endpoint and Turnstile site key. An empty value, a Calendly URL that isn't `https://*.calendly.com` or a Formspree endpoint that isn't `https://formspree.io/f/<id>` leaves that widget out and logs a console warning (there are no visible "not configured" notes any more). If Calendly fails to load, the `data-load-error="calendly"` note is shown.
- **Required markers**: Name, Email and Message labels end with `<span class="field__required" aria-hidden="true">*</span>` (`--color-required`, an alias of `--color-error`, ≥7:1 on the card), and their inputs have `required` + `aria-required="true"`. Phone number's label ends with `(optional)` in 12px `--color-text-muted`. A "* Required fields" note (12px muted, asterisk readable) sits above the captcha/Send row. These strings came from the user, not copy.md.
- **Testing**: never submit the form to the live Formspree endpoint while testing; stub `fetch` for Formspree URLs.
- **Secrets**: only the public Turnstile SITE key goes in the code. The Turnstile SECRET key goes in the Formspree dashboard (form settings → CAPTCHA → Cloudflare Turnstile), where Formspree verifies each `cf-turnstile-response` token. Never commit a secret key.
- **Calendly**: inline embed via Calendly's `widget.js` (`Calendly.initInlineWidget`), loaded only when Contact comes within 600px of view. It shows the visitor's timezone automatically. The calendar in `04-contact.png` (including the Menlo weekday labels) is Calendly's own UI in an iframe, so our CSS and fonts can't reach it. The embed URL gets `hide_event_type_details=1`, `hide_gdpr_banner=1` and colour parameters (`1b357f` / `ffffff` / `3963ff`), which Calendly applies only on paid plans. Don't rebuild a fake calendar.
- **Turnstile**: explicit render (`theme: 'dark'`, `compact` when the form is under 320px wide), lazy-loaded like Calendly. Its text is Cloudflare's own, so copy.md's "I'm not a robot" can't be shown in it. Tokens are single-use: the widget is reset after every send.
- **Form**: `novalidate` with custom inline errors; the message strings live in `data-msg-*` attributes in `index.html` (they're not in copy.md). Required: Name, Email (format checked), Message, consent, and the captcha when configured. Phone is optional but checked if filled (7–15 digits). On submit the first invalid field gets focus. The form posts `FormData` with `fetch` (`Accept: application/json`, 15s timeout) and explicitly includes the Turnstile token. Success resets the form; errors keep the input. The exact success / error strings from `copy.md` (in `data-msg-success` / `data-msg-error`) are shown in a `role="status"` line that receives focus. There's a `_gotcha` honeypot and a fixed `_subject` for Formspree.

## Still to confirm (don't invent these: leave a clearly marked `TODO` placeholder)

- Turnstile secret key entered in Formspree (form settings → CAPTCHA → Cloudflare Turnstile), and `joincaptience.com` (plus `www.joincaptience.com`) in the widget's hostnames in Cloudflare
- DNS for `joincaptience.com` pointing at GitHub Pages; then turn on "Enforce HTTPS" once GitHub has issued the certificate

## Quality bar

- Semantic HTML: one `<h1>` (the hero tagline), `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`. The wordmark SVG gets `alt="captience"`; the header symbol links to `#home` with an accessible name.
- WCAG AA contrast. All tokens above pass on the surfaces they're used on; re-check any new pairing.
- Visible keyboard focus styles. Everything works by keyboard. Respect `prefers-reduced-motion`.
- Images get `width`/`height` attributes (534×284) and `loading="lazy"` below the fold. Community images use `imageAlt` from config (what the banner shows; the name is already the card title).
- "Skip to content" is the first focusable element; `<main tabindex="-1">` receives focus. Every interactive element has a visible focus style (2px `--color-nav-indicator` outline; inputs get a 2px ring in the same colour).
- No external requests except Calendly (assets.calendly.com, calendly.com), Cloudflare Turnstile (challenges.cloudflare.com) and Formspree (formspree.io), each only when configured.
- To verify, open `index.html` in a browser at 1440×880 and compare each section side by side with its screenshot. Also check 768px and 375px widths.
