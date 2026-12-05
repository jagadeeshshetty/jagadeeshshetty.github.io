# Project Context for Agents

Last updated: 2026-12-05  
Current release: **Version 1.0.0**

## Purpose

This repository is Jagadeesha C's personal static portfolio and collection of small web experiments. It is hosted directly from the repository on GitHub Pages at <https://jagadeeshshetty.github.io/>.

Read this file before changing the project. It records the current architecture, design decisions, deployment behavior, and known constraints so future agents do not need to rediscover them.

## Technology and deployment

- Plain HTML, CSS, and JavaScript; there is no site generator, framework, package build, or root package manager configuration.
- GitHub Pages serves the repository root from the `master` branch.
- The production URL is <https://jagadeeshshetty.github.io/>.
- Root-relative assumptions should be avoided. Use paths relative to the current page so the site continues to work locally and on GitHub Pages.
- CSS and JavaScript references in `index.html` use query-string versions for cache busting. Increment both versions whenever their files change materially.
- GitHub Pages/CDN and browser caches may take several minutes to refresh. Compare deployed assets with cache-busting query parameters when diagnosing differences.

## Current homepage

The homepage is implemented by:

- `index.html` — semantic page structure and project links.
- `style.css` — liquid glass surfaces, colour-mesh backdrop, light/dark tokens, cards, accessibility states, and navigation transition.
- `script.js` — localized date/time, project-link transition, back/forward-cache reset, and the theme switch.
- `image-2.jpeg` — portrait in the masthead, shown as a contact-poster card (`span.portrait`, 4:5, rounded). The photo has a plain white backdrop, so `::before` multiplies a colour wash over it (tinting the white to pastel), `::after` adds a top sheen and a dark foot fade, and `.portrait__chip` ("QA · Web · Art") is a frosted caption on the fade. In dark mode the photo is dimmed with a filter; the overlays carry `z-index` so they stay above it.
- `assets/images/teak-table-texture.jpg` — teak texture from the earlier paper design; no longer used by the homepage.

### Design direction

The site uses an Apple-style liquid glass design (it replaced the earlier paper-on-teak look in Dec 2026):

- The backdrop is four soft radial colour blobs on `body` (CSS only, no image). Glass needs colour behind it to read as glass.
- One shared glass surface (`.paper`, `.dateline`, `.intro-links a`, `.project-card`): translucent fill, `backdrop-filter: blur() saturate()`, a bright inset top rim and a soft shadow. `.paper::before` adds a top-left sheen. All values are tokens in `:root`.
- Light and dark themes swap tokens only: dark values live under `:root[data-theme="dark"]`. Dark is the default: `<html data-theme="dark">` is in the markup and the system setting is ignored. An inline script in `<head>` applies a saved `localStorage["home-theme"]` before first paint (its own key: Easy DSA uses `theme` on the same origin and defaults to light; other sub-projects have no theme), so there is no flash. The sun/moon button (`#theme-toggle`, beside the clock) flips and saves the choice. `script.js` also updates `meta[name="theme-color"]` and the button's `aria-label`. Without JavaScript the page shows the dark theme. `@supports not (backdrop-filter)` and `prefers-reduced-transparency` swap the glass fill for solid colours.
- System font stack (SF Pro on Apple devices); the name is solid `--ink` for legibility.
- Project cards use the more opaque `--card` fill (not `--glass`) so they stand out from the sheet.
- A mono pill (label + live clock) tops the sheet; below it the masthead pairs the portrait card with the name, intro and pill-shaped profile links.
- Easy DSA (`li.project-featured`) spans the full row with a tinted glass fill and a "Featured" pill badge (`.stamp`).
- The class name `.paper` is kept from the earlier design to avoid churning the HTML and script.
- The project grid is compact: `auto-fill` columns (min 15rem) give three columns on desktop (eight cards under the featured one: 3, 3, 2), then 2 and 1 as space shrinks, no breakpoint needed. Cards show only a title and one line; there is no numbering. At `680px` and below padding and corner radii shrink.
- At `440px` and below the masthead, headings and footer stack vertically, the dateline label hides, and the featured card makes room above its title for the badge.

Preserve the liquid glass aesthetic unless the user explicitly requests a redesign. Keep text contrast readable over the glass in both themes, and reuse the shared glass surface rather than writing new glass rules.

### Navigation interaction

Clicking a `.project-card` applies `body.is-leaving`. The glass sheet quickly blurs, fades, and slightly scales for 160 ms, then JavaScript navigates after 170 ms.

Important behavior:

- Ctrl/Cmd/Shift/Alt-click is not intercepted.
- Non-primary clicks are not intercepted.
- Users who prefer reduced motion navigate without the transition.
- `isNavigating` prevents duplicate activation.
- A `pageshow` listener removes `is-leaving` and resets `isNavigating`. Without it, Back restores the page from the back/forward cache still blurred and unclickable.
- Keep the transition short. Earlier full-page zoom and 3D page-turn experiments caused visible stuttering because large textured surfaces were being scaled.

## Homepage destinations

| Card | Destination | Purpose |
| --- | --- | --- |
| Easy DSA (featured) | `dsa/` | Animated data structures and algorithms course |
| Protocol Explorer | `protocol-explorer/` | Internet protocols, packet by packet (port of protocol-explorer-alpha.vercel.app) |
| System Design | `system-design/` | System design course in animated diagrams (port of designed-to-scale.vercel.app) |
| JavaScript | `js/` | JavaScript notes and browser experiments |
| Tech comics | `tcomic/` | Coding-related comic image collection |
| Software QA | `qa/README.html` | Testing notes and resources |
| Login UI | `test/login/` | Static animated login-form study |
| Date and time | `time/` | Live clock experiment |
| Paintings | `painting/` | Personal artwork gallery |

The résumé is available through `profile/`, and its PDF is `profile/Resume.pdf`. The repository also contains a legacy weather experiment under `weather/`, but it is not currently linked from the homepage.

## Subprojects and limitations

- Each subproject owns its HTML/CSS/JavaScript and is not yet visually unified with the homepage.
- `protocol-explorer/` and `system-design/` are faithful ports of other people's published courses (credited in their READMEs and in their own top bars). Their code is the original build split into classic scripts; read each one's AGENTS.md before changing it.
- Every subproject page includes `assets/home-button.js` (one `<script ... defer>` before `</body>`), which adds a gradient home button linking back to the homepage. The home URL is resolved from the script's own location, so only the include path changes with folder depth. Styles live in a shadow root, so the button and the page cannot affect each other.
  - `data-position="top-left|top-right|bottom-left|bottom-right"` floats it in a free corner; it slides away while scrolling down past 120px and returns on scroll up.
  - `data-mount="<selector>"` places it inline as that element's first child instead (Easy DSA and Protocol Explorer: `.topbar`). If the page's script draws that element later (or redraws it), the button waits for it and puts itself back.
  - `data-mount-min="<px>"` mounts only when the window is at least that wide. Narrower, the button goes into `data-mount-narrow="<selector>"` if given, else floats at `data-position`. Protocol Explorer: 750 px, floating bottom-left. System Design: 880 px, then its drawer's `.tree-root`. The thresholds were measured so the button never changes the original's toolbar layout.
  - Current placements: Easy DSA in its top bar; JS, Tech comics, Paintings, Software QA, html2canvas top-right (their titles sit top-left); Login UI and Weather top-left; Date and time bottom-right; Résumé bottom-left (the PDF toolbar is at the top).
  - Motion: a pop-in on load, a soft ring and a small roof nod every 4.5 s, a hop and "Home" label on hover/focus; all off under reduced motion.
  - New subprojects should include it too, choosing the corner that does not cover their UI.
- `test/login/` is a visual static demo. GitHub Pages cannot process its form POST as a real authentication backend.
- `weather/` depends on geolocation, old jQuery, and a legacy external weather endpoint. Verify the endpoint before presenting it as functional.
- `profile/index.html` is primarily a PDF embed and may need an HTML fallback in a future accessibility pass.
- Painting source images are large. Prefer thumbnails/WebP or AVIF if optimizing that gallery.
- Comic and painting images need meaningful `alt` text and lazy loading in a future accessibility pass.

## Coding conventions

- Keep the root site dependency-free unless the user requests otherwise.
- Prefer semantic HTML and native browser APIs.
- Preserve visible keyboard focus states.
- Respect `prefers-reduced-motion` for all new motion.
- Avoid animating large filters, shadows, or large scaled surfaces; they have already caused performance problems.
- Use responsive sizing (`clamp`, `min`, grid, and media queries) instead of fixed page dimensions.
- Optimize new raster assets before committing them.
- Do not modify unrelated legacy subprojects during homepage-only work.
- Check `git status` before editing because the user may have staged or committed changes between turns.

## Verification checklist

There is currently no automated test suite. For homepage changes:

1. Run `node --check script.js`.
2. Run `git diff --check`.
3. Test at approximately 320px, 680px, and desktop widths.
4. Test keyboard focus and project-card activation.
5. Test with reduced motion enabled.
6. Confirm every relative link works on GitHub Pages.
7. After deployment, verify that live HTML/CSS/JS match local files and account for the GitHub Pages cache.

## Suggested next improvements

- Add an accessible HTML résumé page around the PDF.
- Optimize and lazy-load gallery images.
- Add a custom `404.html`, favicon, social preview metadata, sitemap, and robots file.
- Add automated HTML, link, accessibility, and Lighthouse checks through GitHub Actions.
- Standardize visual identity across subprojects (navigation home is done via `assets/home-button.js`).

## Release documentation

The public release history and project overview live in `README.md`. Update both `README.md` and this context file when architecture, deployment, or major interaction behavior changes.
