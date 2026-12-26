# Technical Design Document

## 1. Purpose and authority

This document translates the approved requirements for the Nelson Islamic Community Website into an implementation design.

**Source of truth:** `requirements.md` remains authoritative for scope and acceptance criteria. This document does not replace or expand those requirements. If a conflict is found, follow `requirements.md` and record the discrepancy rather than silently changing scope.

**Visual source of truth:** the supplied Google Stitch export in `design-reference/`. Use the screenshots, `nelson_masjid_design_system.md`, exported HTML, and supplied assets as design references. Rebuild the experience using production components; do not copy the prototype HTML wholesale.

The site serves the Nelson Muslim community in Aotearoa New Zealand. It must communicate accurately and warmly, especially for visitors unfamiliar with the masjid.

## 2. Decisions and constraints

- Framework: Next.js App Router.
- Language: TypeScript with strict checking.
- UI: React and Tailwind CSS.
- Components: shadcn/ui where useful; Lucide React icons.
- CMS: existing Sanity project, using `next-sanity` and Sanity Studio.
- Hosting: Vercel.
- Version control: GitHub.
- Motion: subtle Motion/Framer Motion only where it improves the experience; respect `prefers-reduced-motion`.
- Do not add Supabase, Firebase, PostgreSQL, a second database, or custom infrastructure.
- No donations or payment flows in the initial launch.
- Use Next.js Server Components by default. Add Client Components only for genuine interactions.
- Reuse native Next.js, Sanity, and Vercel capabilities before building custom systems.
- Avoid new dependencies unless they materially simplify a required feature.

### Existing Sanity project

- Project ID: `9s8odfhd`
- Dataset: `production`
- Prefer Sanity Studio integrated at `/admin`, if compatible with the existing app structure.
- Do not create another Sanity project.
- Do not commit credentials or tokens.

Suggested environment variables (only add those actually required):

```dotenv
NEXT_PUBLIC_SANITY_PROJECT_ID=9s8odfhd
NEXT_PUBLIC_SANITY_DATASET=production
SANITY_API_VERSION=2026-01-01
# Add only if needed:
SANITY_API_READ_TOKEN=
SANITY_API_WRITE_TOKEN=
```

Use a stable supported Sanity API version rather than blindly copying the example date if the project already specifies one. Public project ID and dataset are not secrets. Any write token must remain server-side. Keep `.env.local` out of Git and provide `.env.example` with blank placeholders.

## 3. Application architecture

Use a conventional Next.js App Router structure. Adapt to an existing project if one is already initialized; do not overwrite useful files.

Suggested structure:

```text
app/
  (website)/
    layout.tsx
    page.tsx
    prayer-times/page.tsx
    about/page.tsx
    events/page.tsx
    events/[slug]/page.tsx
    gallery/page.tsx
    announcements/page.tsx
    announcements/[slug]/page.tsx
    contact/page.tsx
  admin/                         # Sanity Studio route, if integrated
  api/
    contact/route.ts             # only if a delivery provider is configured
    revalidate/route.ts          # protected Sanity webhook, if used
components/
  layout/
  home/
  prayer-times/
  events/
  announcements/
  gallery/
  contact/
  ui/
sanity/
  env.ts
  client.ts
  image.ts
  queries/
  schemas/
  structure.ts
lib/
  utils.ts
  validation/
public/
  images/
  icons/
```

This is a guide, not a requirement to create every directory immediately. Keep the structure simple and consistent with the repository.

### Rendering and data flow

- Public pages should be server-rendered or statically generated where appropriate.
- Fetch published content from Sanity using typed GROQ queries.
- Use `next/image` and Sanity image URL helpers for optimized imagery.
- Keep interactive controls (gallery lightbox, filters, mobile navigation, forms) in small client components.
- Use `notFound()` for missing event and announcement slugs.
- Revalidate content using Sanity webhooks or the simplest reliable native approach. Protect any revalidation endpoint with a secret.
- Provide robust loading, empty, error, and not-found states. Do not hide failures by inventing content.

## 4. Routes and information architecture

| Route | Purpose |
|---|---|
| `/` | Homepage |
| `/prayer-times` | Approved prayer timetable and status |
| `/about` | Masjid and community information |
| `/events` | Published community events |
| `/events/[slug]` | Event details |
| `/gallery` | Published photography |
| `/announcements` | Published announcements |
| `/announcements/[slug]` | Announcement details |
| `/contact` | Contact information and location |

The primary navigation should link to the listing/top-level pages, not individual detail routes. Detail pages are reached from their parent listings.

## 5. Visual system and responsive design

The Stitch export defines the visual direction. Preserve its identity while making small, sensible improvements for accessibility, usability, and responsive behaviour.

### Design tokens

| Token | Value |
|---|---|
| Deep Forest Green | `#173F35` |
| Muted Sage Green | `#829B87` |
| Warm Ivory | `#F8F6F0` |
| Soft White | `#FFFFFF` |
| Champagne Gold | `#C5A46D` |
| Dark Charcoal | `#252A27` |
| Muted Gray-Green | `#6C756F` |
| Contrast-supporting gray-green | `#58605D` |

Typography:
- Headings: Playfair Display.
- Body, navigation, and UI: Manrope.
- Prayer times/countdowns: Red Hat Mono.

Use `next/font` where possible to avoid layout shifts and unnecessary external font requests. Define tokens centrally in Tailwind/CSS variables rather than scattering hex values.

### Layout and interaction guidance

- Desktop reference: approximately 1280px, centred content with a maximum width around `max-w-7xl`, 12-column composition where useful, and 24–32px gutters.
- Mobile reference: approximately 390px, 16–20px side margins.
- Use a 4/8px spacing rhythm.
- Typical section spacing: around 72px desktop; larger feature sections may use around 96px. Reduce spacing appropriately on mobile.
- Cards: approximately 12–16px radius; buttons: approximately 8–10px radius.
- Prefer restrained borders and subtle shadows. Avoid glassmorphism and excessive decoration.
- Ensure touch targets are at least 44px where practical.
- Provide visible focus states, keyboard operation, semantic headings, labels, and sufficient contrast.
- Do not rely on colour alone to communicate status.
- Support reduced motion.

### Stitch reference handling

Inspect every relevant folder in `design-reference/`, especially:
- `nelson_masjid_design_system.md`
- `homepage_desktop/` and `homepage_mobile/`
- `prayer_times/`
- `about_the_masjid/`
- `community_events/`
- `photo_gallery/`
- `announcements/`
- `contact_location/`

Compare implemented pages with their supplied screenshots at desktop and mobile sizes. The exported HTML is a visual reference, not production architecture.

## 6. Sanity content model

Use Sanity as the content backend. Define only fields that are useful to the approved requirements. Prefer clear, editor-friendly schemas with validation.

Recommended document types:

### `siteSettings`
Singleton or equivalent settings document for confirmed site-wide information:
- Site title and description.
- Confirmed masjid address and contact details, only when supplied and verified.
- Navigation/footer settings only if editors need to manage them.
- Social links only when approved and confirmed.

### `event`
- Title.
- Slug.
- Summary/excerpt.
- Main image and meaningful alt text.
- Start and end date/time.
- Venue/location (verified).
- Body/content.
- Optional event category.
- Published/draft state handled by Sanity's native publishing workflow.

### `announcement`
- Title.
- Slug.
- Summary.
- Main content.
- Optional image and alt text.
- Publication date.
- Optional expiry/archive date if required by the content workflow.

### `galleryImage` or `galleryAlbum`
Choose the simpler model that supports the designed gallery:
- Image asset.
- Descriptive alt text (required where the image conveys information).
- Caption.
- Optional album/category and display order.

### `aboutContent`
Use structured sections or a small number of fields for the About page. Avoid building a generic page-builder unless the requirements truly need one.

### `prayerTimetable`
- Location/masjid identifier if needed.
- Month and year or effective date range.
- Timezone: `Pacific/Auckland`.
- Source name and source URL.
- Imported date/time.
- Last verified date/time.
- Approval status and approver metadata if practical.
- Status/notes for source failures or stale data.
- Prayer records for the timetable, preserving the source's actual fields.

### Prayer record
Represent only values actually supplied by the verified source:
- Prayer name.
- Date (if records are daily).
- Adhan time, only if provided.
- Iqama time, only if provided.
- Any source-provided additional fields that are genuinely required.

Do not create guessed Iqama values or derive times using a custom calculation engine.

### Sanity editorial workflow

- Use native draft/published states, preview, revision history, and access controls.
- Public queries must return published content only.
- Add validation for required fields, slugs, dates, image alt text, and timetable completeness.
- Keep editorial permissions limited to appropriate users.
- Use preview/draft mode only through protected server-side configuration.
- Do not expose write tokens to the browser.

## 7. Prayer timetable architecture (Phase 2)

The initial public site may include the route and UI structure, but the full timetable ingestion workflow is Phase 2 and must not block Phase 1.

Agreed source strategy:

```text
Official FiANZ timetable
        |
Source investigation
        |
Importer or manual import
        |
Parsing + validation
        |
Sanity draft timetable
        |
Staff review and approval
        |
Published approved timetable
        |
Next.js prayer-times page and homepage summary
```

Source:
- Official FiANZ page: https://fianz.com/prayer-times/
- Do not use `iman.co.nz` as an alternative mirror.
- Do not use MAWAQIT for this initial implementation.
- Do not build a prayer-time calculation engine or use Adhan.js.

Before automated retrieval:
1. Inspect how the official page renders its data.
2. Determine whether location/month selection is required.
3. Identify whether a documented or machine-readable source exists.
4. Review terms and robots/access restrictions.
5. Do not invent endpoints or assume scraping is permitted.

If retrieval is not permitted or is unreliable, provide a documented manual import workflow.

Operational rules:
- The polling/import schedule is provisional; do not claim FiANZ publishes on a confirmed cadence without evidence.
- Check for changes and avoid unnecessary duplicate imports.
- Require staff approval before a timetable becomes public.
- Preserve the last approved timetable if a new import fails.
- Record source, import time, verification time, and approval status.
- Use `Pacific/Auckland` and account for daylight saving.
- Display clear stale/unavailable status where appropriate.
- Never display fabricated prayer values or calculate fallback values.

Keep the importer independent of the frontend so it can later be replaced by an official API if one becomes available.

## 8. Contact and location

- Display only verified address, phone, email, opening information, and external destinations.
- Treat all placeholder values in Stitch designs as placeholders; do not publish them as facts.
- A map embed or map link is optional and must use an approved, verified destination.
- Build the contact form UI with client/server validation and accessible error/success states.
- Do not claim a message has been delivered unless an actual delivery provider has been configured and the provider confirms success.
- Contact delivery is optional Phase 3. Do not introduce a paid provider or database without approval.
- If delivery is not configured, clearly label the form as not yet active or provide only verified direct contact methods.

## 9. Content integrity and placeholder policy

The Stitch prototype contains example content and placeholder details. Treat all unverified content as `Placeholder_Content`.

Examples that must not be published as real facts include:
- `123 Tasman Street (Placeholder)`.
- `+64 3 000 0000 (Placeholder)`.
- Sample prayer times.
- Sample events, announcements, testimonials, or community statistics.

Use neutral, clearly marked development placeholders only where needed to complete the UI. Keep placeholders visually or editorially identifiable in development and replace them with verified information before launch. Never fabricate masjid history, leadership, services, contact details, prayer timings, event details, or testimonials.

## 10. Accessibility, SEO, and performance

- Use semantic HTML and logical heading hierarchy.
- Ensure keyboard access for navigation, dialogs/lightboxes, filters, and forms.
- Provide labels and useful validation messages.
- Provide meaningful image alt text; decorative images should have empty alt text.
- Maintain readable contrast and visible focus.
- Set page-specific metadata and social metadata.
- Generate sitemap and robots configuration.
- Use canonical URLs where appropriate.
- Optimize images and fonts; avoid unnecessary client JavaScript.
- Add structured data only when facts are verified and the schema is appropriate.
- Lighthouse 90, LCP under 2.5s, CLS under 0.1, and INP under 200ms are targets, not excuses to delay all delivery. Measure and improve after the core experience works.

## 11. Security and privacy

- Keep secrets in environment variables.
- Never commit `.env.local`, tokens, or credentials.
- Keep Sanity write access server-side.
- Validate and sanitize untrusted input.
- Return generic public-facing errors; log useful diagnostics server-side without exposing secrets.
- Protect webhook/revalidation endpoints.
- Use HTTPS in production and sensible security headers/CSP.
- Do not collect unnecessary personal information.
- Avoid custom rate-limiting/spam infrastructure unless a real requirement and approved service justify it.

## 12. Deployment

- Deploy the Next.js application to Vercel.
- Connect the GitHub repository and configure environment variables in Vercel.
- Use Vercel preview deployments for review.
- Start with the Vercel-provided domain; connect a custom domain only after approval.
- Document required environment variables and deployment steps.
- Verify production build, routes, CMS access, images, metadata, and responsive behaviour before launch.

## 13. Delivery sequence

### Phase 1 — Core website
Build the working foundation, all required routes, Stitch-aligned responsive UI, reusable components, essential Sanity schemas/Studio, placeholder-safe content, and a deployable foundation. Prayer ingestion and optional third-party integrations must not block this phase.

### Phase 2 — Prayer times
Investigate FiANZ, implement permitted automated or manual ingestion, validate imported data, require approval, and display the approved timetable with reliable stale/error states.

### Phase 3 — Optional enhancements
Add contact email delivery only after provider configuration, approved map/social links, improved preview/editor workflows where needed, approved analytics, and further performance refinement.

## 14. Definition of done

A task is complete only when:
- Its acceptance criteria are met.
- The implementation follows this design and `requirements.md`.
- Relevant responsive states have been checked.
- Keyboard/accessibility basics have been checked for interactive UI.
- TypeScript and production build checks pass, or a specific external blocker is documented.
- No fake content, secrets, or unsupported integrations have been introduced.
- The actual changed files and any remaining limitations are reported honestly.
