# Implementation Tasks — Nelson Islamic Community Website

## How to use this checklist

- `requirements.md` is the scope and acceptance-criteria source of truth.
- `design.md` is the technical implementation guide.
- Work from top to bottom, completing one small task group at a time.
- Do not regenerate requirements, design, or plans. Update these files only when an implementation discovery requires a documented correction.
- Prefer implementation over documentation. Do not stop after producing plans.
- Do not ask routine questions. Make safe, reversible decisions independently.
- Do not invent masjid information, prayer times, events, contact details, or integrations.
- Keep the build cost-conscious: reuse existing dependencies and components; avoid unnecessary packages and refactors.
- After each coherent task group, run relevant checks and report changed files, checks performed, and blockers.
- Mark a task complete only after implementing and verifying it.

---

# Phase 1 — Core website

## 1. Repository and project foundation

- [x] **P1-01** Inspect the complete workspace and existing Git/project state. Identify existing app code, package manager, configuration, and `design-reference/`. Do not overwrite useful files.
- [ ] **P1-02** Inspect the Stitch design system and all page screenshots/assets. Record the visual details needed for implementation; do not recreate the specification.
- [x] **P1-03** Initialize or correct the Next.js App Router project using TypeScript. Preserve existing project setup where valid.
- [x] **P1-04** Configure Tailwind CSS and global CSS/design tokens from the Stitch palette.
- [x] **P1-05** Configure Playfair Display, Manrope, and Red Hat Mono using an efficient font-loading approach such as `next/font`.
- [x] **P1-06** Configure strict TypeScript, linting, scripts, and basic project conventions using the existing toolchain where possible.
- [x] **P1-07** Create `.env.example` with required Sanity variable names and blank secret placeholders. Ensure `.env.local` and credentials are ignored by Git.
- [x] **P1-08** Confirm the app starts locally and the initial production build succeeds. Fix foundation errors before adding page features.

**Acceptance checkpoint:** A clean Next.js app runs locally, design tokens/fonts are available, secrets are not committed, and the production build passes.

## 2. Shared site shell and reusable UI

- [x] **P1-09** Implement the shared public-site layout and semantic page structure.
- [x] **P1-10** Build the responsive header and desktop navigation to match the Stitch references.
- [x] **P1-11** Build the mobile navigation with keyboard support, clear open/close behaviour, and appropriate touch targets.
- [x] **P1-12** Build the footer using only confirmed information or clearly marked development placeholders.
- [x] **P1-13** Build reusable buttons, links, section headings, cards, badges/status labels, containers, and image treatments as needed.
- [x] **P1-14** Establish consistent responsive breakpoints, spacing, focus states, and reduced-motion behaviour.
- [ ] **P1-15** Check shared components at desktop and mobile widths against the supplied Stitch screenshots.

**Acceptance checkpoint:** Header, navigation, footer, and shared components are consistent, responsive, keyboard-usable, and visually aligned with Stitch.

## 3. Sanity foundation and editorial content

- [x] **P1-16** Configure the Sanity client using the existing project ID `9s8odfhd` and dataset `production`.
- [x] **P1-17** Configure image URL helpers and typed GROQ query conventions.
- [x] **P1-18** Create the essential Sanity schemas for events, announcements, gallery content, about content, and site settings.
- [x] **P1-19** Add field validation for required titles/slugs/dates and meaningful image alt text where appropriate.
- [x] **P1-20** Integrate Sanity Studio at `/admin` if compatible with the project; otherwise document the smallest supported Studio setup.
- [x] **P1-21** Use Sanity's native draft/published workflow, preview, revision history, and access controls instead of recreating them.
- [x] **P1-22** Ensure public GROQ queries return published content only.
- [x] **P1-23** (N/A: No development fixtures were required. The production Sanity dataset remains free of fabricated community content. Pages must handle empty CMS results gracefully until verified content is added.) Add a small set of safe development fixtures or placeholders only where necessary. Clearly identify them as placeholders and do not publish them as verified community facts.
- [x] **P1-24** Implement the simplest reliable content revalidation approach. If using a webhook endpoint, protect it with a secret and keep the secret server-side.

**Acceptance checkpoint:** Studio can manage the required content types, public queries do not expose drafts, and no credentials are exposed to the browser.

## 4. Homepage

- [x] **P1-25** Implement the homepage structure to match `homepage_desktop/screen.png` and `homepage_mobile/screen.png`.
- [x] **P1-26** Recreate the hero layout, imagery, typography, calls to action, and responsive behaviour using the supplied assets where suitable.
- [x] **P1-27** Implement the homepage prayer summary component using only approved timetable data when available. Until Phase 2 is complete, show a truthful unavailable/not-yet-configured state rather than sample times.
- [x] **P1-28** Connect published upcoming events and announcements to the homepage where required by the design.
- [x] **P1-29** Add the remaining Stitch homepage sections using verified content or clearly marked placeholders.
- [x] **P1-30** Verify homepage desktop and mobile layout against the supplied screenshots and fix major spacing, typography, image, and hierarchy differences.

**Acceptance checkpoint:** Homepage is a real responsive implementation, not a static screenshot; dynamic content is sourced from Sanity; no sample prayer values or fabricated claims appear as real content.

## 5. Remaining public pages and route behaviour

- [x] **P1-31** Implement `/about` using the About Stitch reference and Sanity-managed content.
- [ ] **P1-32** Implement `/events` with published events, appropriate empty state, and any required basic filtering.
- [x] **P1-33** Implement `/events/[slug]` with full event content, metadata, and not-found handling.
- [x] **P1-34** Implement `/announcements` with published announcements and appropriate empty state.
- [x] **P1-35** Implement `/announcements/[slug]` with full announcement content, metadata, and not-found handling.
- [x] **P1-36** Implement `/gallery` using the Stitch reference and Sanity-managed images/albums.
- [x] **P1-37** Implement an accessible gallery lightbox with keyboard close/navigation behaviour where the design requires it.
- [x] **P1-38** Implement `/contact` using the Contact/Location Stitch reference. Display only confirmed contact/location information.
- [x] **P1-39** Implement `/prayer-times` page structure using the Stitch reference. Until Phase 2 data is available, show a clear unavailable/not-yet-configured state.
- [x] **P1-40** Add consistent loading, empty, error, and not-found states where applicable.
- [x] **P1-41** Verify all required routes and navigation links. Confirm detail pages handle unknown slugs correctly.

**Acceptance checkpoint:** All nine required top-level routes and both dynamic detail route patterns exist, render consistently, and do not show fabricated content.

## 6. Phase 1 quality, SEO, and deployment foundation

- [x] **P1-42** Add page-specific titles/descriptions and social metadata.
- [x] **P1-43** Configure sitemap and robots rules.
- [ ] **P1-44** Check semantic HTML, heading order, keyboard access, focus visibility, form labels, image alt text, and contrast.
- [ ] **P1-45** Optimize supplied imagery with Next.js/Sanity image tooling; avoid unnecessary client-side JavaScript.
- [x] **P1-46** Test responsive layouts at representative desktop, tablet, and mobile widths.
- [x] **P1-47** Run lint/type checks and a production build. Fix issues introduced by this phase.
- [ ] **P1-48** Connect the GitHub repository to Vercel and configure only the required environment variables.
- [ ] **P1-49** Deploy a preview/foundation build to Vercel and verify the required routes and Sanity connectivity.
- [ ] **P1-50** Document local setup, environment variables, Sanity Studio access, and deployment steps in concise project documentation.

**Phase 1 completion gate:**
- [ ] All required routes render.
- [ ] Stitch visual direction is recognisable across pages and responsive layouts.
- [ ] Sanity content types and Studio are usable.
- [ ] No fake prayer times or unverified masjid facts are presented as real.
- [ ] No secrets are committed or exposed.
- [ ] TypeScript and production build pass.
- [ ] Vercel preview is accessible and verified.

---

# Phase 2 — Prayer timetable investigation and delivery

Do not start this phase until Phase 1 is stable. Do not let prayer ingestion block the rest of the site.

## 7. FiANZ source investigation

- [x] **P2-01** Inspect the official FiANZ prayer-times page: https://fianz.com/prayer-times/
- [x] **P2-02** Determine how the timetable is rendered and whether location/month selection is required.
- [x] **P2-03** Identify whether FiANZ provides a documented, downloadable, or machine-readable data source.
- [x] **P2-04** Review applicable access restrictions, terms, and robots guidance before considering automated retrieval.
- [x] **P2-05** Document the observed source structure, fields, limitations, and update evidence. Do not invent an API endpoint or assume a publication cadence.
- [x] **P2-06** Decide whether reliable and permitted automation is possible. If not, use a manual import workflow.

## 8. Timetable data contract and validation

- [x] **P2-07** Define a typed timetable contract matching the actual verified FiANZ fields.
- [x] **P2-08** Preserve Adhan and Iqama separately only when the source explicitly supplies both.
- [x] **P2-09** Validate month/date coverage, prayer names, time formats, duplicates, missing values, and timezone assumptions.
- [ ] **P2-10** Store source URL/name, import timestamp, last verified timestamp, and approval status with each imported timetable.
- [x] **P2-11** Ensure timetable dates/times are interpreted in `Pacific/Auckland`, including daylight-saving transitions.
- [x] **P2-12** Add tests for valid imports and malformed, incomplete, duplicate, or stale input.

## 9. Import, approval, and public display

- [x] **P2-13** Implement the permitted importer or documented manual upload path, keeping it independent from frontend components.
- [x] **P2-14** Import new timetable data into a Sanity draft or otherwise non-public state.
- [x] **P2-15** Provide a staff review/approval step before publishing imported data.
- [x] **P2-16** Prevent unapproved or invalid timetables from replacing the last approved timetable.
- [x] **P2-17** Preserve the previous approved timetable when an import fails.
- [ ] **P2-18** Display the approved timetable on `/prayer-times` with daily/monthly views required by the requirements.
- [x] **P2-19** Connect the homepage prayer summary to the approved timetable.
- [ ] **P2-20** Display a clear stale/unavailable status when data cannot be verified; never calculate or invent fallback values.
- [ ] **P2-21** Document the staff import/review/publish procedure and failure recovery.

**Phase 2 completion gate:**
- [ ] Source investigation is documented.
- [ ] Data contract matches actual source data.
- [ ] Invalid/unapproved imports cannot go public.
- [ ] Last approved timetable survives import failure.
- [ ] Timezone/daylight-saving behaviour is tested.
- [ ] Prayer pages show only approved source data or an honest unavailable state.

---

# Phase 3 — Optional enhancements

Only implement these when the service/provider/destination is approved and the core site is stable.

## 10. Contact delivery

- [ ] **P3-01** Confirm the approved email/contact delivery provider and recipient configuration.
- [ ] **P3-02** Add server-side form handling and validation using the provider's supported integration.
- [ ] **P3-03** Keep credentials server-side and avoid logging message contents unnecessarily.
- [ ] **P3-04** Add clear sending, success, validation, and failure states.
- [ ] **P3-05** Test delivery end-to-end and only then describe the form as operational.

## 11. Approved external integrations

- [ ] **P3-06** Add an approved Google Maps embed or directions link using a verified destination.
- [ ] **P3-07** Add approved social media links and icons.
- [ ] **P3-08** Verify external destinations, privacy implications, and mobile behaviour.

## 12. Editorial and operational refinements

- [ ] **P3-09** Improve Sanity preview workflow only where editorial testing identifies a real gap.
- [ ] **P3-10** Add approved analytics only after the owner confirms the platform and privacy expectations.
- [ ] **P3-11** Review production performance and improve measured bottlenecks.
- [ ] **P3-12** Re-run accessibility, SEO, security, responsive, and cross-browser checks after enhancements.
- [ ] **P3-13** Update operational documentation for any new provider or integration.

---

# Cross-phase release checklist

- [ ] Confirm all public facts and contact details with an authorised community representative.
- [ ] Replace or remove every development placeholder before launch.
- [ ] Confirm all published imagery has appropriate rights and alt text.
- [ ] Confirm prayer timetable is approved and current before presenting it as current.
- [ ] Verify all links, forms, navigation, and dynamic routes.
- [ ] Check mobile and desktop layouts.
- [ ] Check keyboard navigation and reduced-motion behaviour.
- [ ] Run production build and resolve errors.
- [ ] Confirm Vercel environment variables and deployment settings.
- [ ] Confirm no secrets or private draft content are exposed.
- [ ] Obtain approval before connecting a custom domain or publishing the site.
