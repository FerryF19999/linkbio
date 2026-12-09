# NEMU Link Bio landing

Initial scope: root landing. The user subsequently added the NEMU AI public profile and the /app dashboard. Admin auth and all API contracts stay unchanged.

## Product decision

An Indonesian creator or small business should understand the free link-bio product, explore a real profile, then join the free early-access waitlist. Registration does not promise immediate dashboard access. There is no subscription price.

## Visual system

- Geist, inherited from the existing app; Indonesian content.
- White and near-white surfaces; ink #29232f; muted text #6b6475.
- Official NEMU purple #704bfd for brand accents; #5d33df for filled actions with white text.
- One dark section #302044 for free-access registration.
- 1180px content width; 24–28px mobile gutters; 52px main actions; 44px minimum preview controls.
- Desktop: two-column hero with actual interactive NEMU profile example, then three real profile previews.
- Mobile: reading order, no side-scrolling galleries, full-width content and native menu disclosure.
- Theme changes only affect the demonstration. Profile links open actual destinations.
- Motion limited to short color/hover transitions with reduced-motion overrides.

## Preserved behavior

- Existing POST /api/waitlist; fields, validation, loading, success, duplicate and retry messages retained.
- Authenticated administrators get dashboard actions; no public admin-navigation promotion.
- NEMU AI, Cek Harga di Sini and Nourri Active remain reachable. Other public profiles retain their themes and content.
- Metadata retains free-offer messaging and canonical production links.

## Verification

Production build, scoped lint, node regression tests and browser checks at 320, 390, 768 and 1440 CSS pixels. Menu selection/Escape, theme selection, primary action, empty-form validation and FAQ expansion exercised. Production submissions are not fabricated for testing.

## Added profile and dashboard scope

- NEMU profile: grouped business, downloads and social destinations; titles align left; all existing link IDs/URLs and analytics handlers remain intact. Explicit administrator-defined collection ordering takes precedence.
- A native CSS Indonesian flag avoids unsupported flag glyphs on Windows.
- Dashboard: Indonesian primary navigation, public-profile address, multiline bio editing, real save/error/retry state, and grouped page preview.
- Analytics, waitlist and submission screens use available desktop width instead of a persistent preview sidebar.
- Browser verification of the dashboard used an isolated development-only page with simulated API responses, never private production submissions or analytics. The page and all simulation code were removed before the production build.
- Dashboard checks: add/edit/reorder/hide/archive/restore links, menu dialog, preview Escape, range filters, save failure and retry recovery.
- Production administrator session redirected back to login. Authenticated live dashboard testing is therefore not claimed; authentication rules were not changed.
