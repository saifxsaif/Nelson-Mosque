# Requirements Document

## Introduction

Nelson Islamic Community Website is a production website for the Nelson Muslim community in Aotearoa New Zealand. The website shall preserve the supplied Google Stitch visual identity and provide trustworthy public information about the masjid, prayer times, community activities, announcements, images, location, and contact options.

The website shall use Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, Lucide icons, the existing Sanity project and Sanity Studio, and Vercel deployment. Public content shall be managed through Sanity except for prayer timetable data imported from, or manually entered from, the approved FiANZ source and passed through validation and masjid approval. The website shall reuse Sanity's native draft/published workflow, revision history, preview, and access-control capabilities wherever those capabilities meet the agreed scope. The website shall not present unconfirmed masjid facts or fabricated prayer times as official information. No additional paid service, database, hosting platform, or infrastructure shall be required for the initial launch.

## Glossary

- **Public_Website**: The visitor-facing Nelson Islamic Community Website built with Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, and Lucide.
- **Sanity_Project**: The existing Sanity project supplied for the Nelson Islamic Community Website.
- **Sanity_Studio**: The editorial interface connected to the Sanity_Project for creating, reviewing, publishing, archiving, and previewing content through Sanity's native capabilities.
- **Editorial_User**: An authorized person who manages content in Sanity_Studio.
- **FiANZ**: The Federation of Islamic Associations of New Zealand or the official FiANZ timetable source approved for Nelson prayer data.
- **Source_Investigation**: The initial documented review of an official timetable source's identity, structure, reliability, retrieval permission, available fields, and suitability for automated retrieval or manual import.
- **Manual_Timetable_Import**: A documented workflow for an authorized Editorial_User to enter or upload timetable values copied from an approved official source when automated retrieval is unsuitable or not permitted.
- **Timetable_Contract**: The project-approved set of source fields, formats, date rules, and required values for a prayer timetable; the contract SHALL require only values that the approved source supplies and the project owner has designated as required.
- **Prayer_Record**: A date-specific record containing source status and approved prayer values such as Fajr, Dhuhr, Asr, Maghrib, Isha, Jumu'ah, Adhan, Iqama, and optional sunrise values when supplied by the approved source.
- **Prayer_Source_Status**: The status of a Prayer_Record source, including `pending`, `validated`, `approved`, `stale`, `unavailable`, or `invalid`.
- **Approved_Prayer_Record**: A Prayer_Record that passed validation and was explicitly approved by an authorized Editorial_User.
- **Placeholder_Content**: Clearly labeled illustrative content used when official Nelson masjid information has not been confirmed.
- **Published_Content**: Sanity content that an authorized Editorial_User has published and that is eligible for public rendering.
- **Draft_Content**: Sanity content that has not been published and is unavailable to unauthenticated public visitors.
- **Archived_Content**: Sanity content intentionally removed from public presentation while retained for editorial history.
- **Design_System**: The supplied Nelson Masjid design system defining Deep Forest Green `#173F35`, Warm Ivory `#F8F6F0`, Muted Sage Green `#829B87`, Champagne Gold `#C5A46D`, typography, spacing, shape, elevation, motion, and component rules.
- **FiANZ_Ingestion**: The controlled process that investigates, retrieves or manually imports, records, normalizes, and validates data from the approved FiANZ source.
- **Contact_Delivery_Provider**: An explicitly configured server-side service authorized to deliver contact messages to the masjid; the provider is optional for the initial launch.
- **Nelson_Local_Time**: The `Pacific/Auckland` timezone used for prayer dates, countdowns, event dates, and displayed local times.
- **Production_Environment**: The Vercel-hosted deployment using production Sanity credentials and production environment variables.
- **Delivery_Plan**: The ordered implementation phases, scope, acceptance evidence, dependencies, owners, and rollback conditions for the feature.
- **Project_Documentation**: The operational and editorial handoff documentation required to run, maintain, and update the website.

## Requirements

### Requirement 1: Public information architecture and routes

**User Story:** As a visitor, I want predictable pages for worship, community, and practical information, so that I can find the information needed to visit and participate.

#### Acceptance Criteria

1. WHEN a visitor requests the `/` path, THE Public_Website SHALL render the home page.
2. WHEN a visitor requests the `/prayer-times` path, THE Public_Website SHALL render the prayer timetable page.
3. WHEN a visitor requests the `/about` path, THE Public_Website SHALL render the about-the-masjid page.
4. WHEN a visitor requests the `/events` path, THE Public_Website SHALL render the community events page.
5. WHEN a visitor requests the `/events/[slug]` path with a slug matching Published_Content, THE Public_Website SHALL render the published event detail page for that slug.
6. WHEN a visitor requests the `/gallery` path, THE Public_Website SHALL render the photo gallery page.
7. WHEN a visitor requests the `/announcements` path, THE Public_Website SHALL render the announcements page.
8. WHEN a visitor requests the `/announcements/[slug]` path with a slug matching Published_Content, THE Public_Website SHALL render the published announcement detail page for that slug; IF the slug does not match Published_Content, THEN THE Public_Website SHALL render the branded not-found response defined for invalid public paths and SHALL not expose Draft_Content or Archived_Content.
9. WHEN a visitor requests the `/contact` path, THE Public_Website SHALL render the contact and location page.
10. THE Sanity_Studio SHALL provide an access path for authorized Editorial_Users, either as a route or as separately documented access instructions.
11. WHEN a visitor views the Public_Website in a desktop or mobile layout, THE Public_Website SHALL expose primary navigation containing a usable link targeting each public listing path: `/`, `/prayer-times`, `/about`, `/events`, `/gallery`, `/announcements`, and `/contact`.
12. WHEN a visitor views a Published_Content event or announcement summary, THE Public_Website SHALL provide a usable link targeting the corresponding `/events/[slug]` or `/announcements/[slug]` detail route.
13. WHEN a visitor requests a path other than `/`, `/prayer-times`, `/about`, `/events`, `/events/[slug]`, `/gallery`, `/announcements`, `/announcements/[slug]`, or `/contact`, THE Public_Website SHALL render a branded not-found response that displays the Nelson Islamic Community Website identity and provides usable links targeting `/` and `/prayer-times`.

### Requirement 2: Stitch visual identity and responsive experience

**User Story:** As a community visitor, I want a calm and recognizable website that matches the supplied Stitch references, so that the website feels trustworthy and consistent across devices.

#### Acceptance Criteria

1. THE Public_Website SHALL assign every user-visible interface background, surface, text, border, interactive, error, and success color to a named Design_System color token, including Deep Forest Green, Warm Ivory, Muted Sage Green, Champagne Gold, accessible text tones, surface tones, and error/success tones.
2. THE Public_Website SHALL use Playfair Display for all display and headline text, Manrope for all body, navigation, form, and interface text, and Red Hat Mono with tabular numerals for prayer-time values and countdown values.
3. THE Public_Website SHALL use spacing values on the Design_System 4 CSS-pixel/8 CSS-pixel grid, desktop gutters of 24–32 CSS pixels, mobile page margins of 16–20 CSS pixels, 12–16 CSS-pixel corner radii for cards and media frames, 8–10 CSS-pixel corner radii for buttons and inputs, 9999 CSS-pixel corner radii for status pills and category tags, 1 CSS-pixel hairline borders, and the Design_System interaction durations of 150 milliseconds for state changes, 280 milliseconds for surface entry, and 180 milliseconds for surface exit.
4. WHEN the Public_Website renders an icon represented in a supplied Stitch reference, THE Public_Website SHALL render that icon using Lucide and SHALL provide an accessible name when the icon conveys information or hide the icon from assistive technology when it is decorative.
5. THE Public_Website SHALL treat every supplied file in the `design-reference` folder as the primary visual reference and SHALL preserve the supplied Stitch composition for `/`, `/prayer-times`, `/about`, `/events`, `/gallery`, `/announcements`, and `/contact` by maintaining the corresponding reference's shared header and footer, heading hierarchy, section presence and order, content-card pattern, and primary navigation structure; CMS-managed text, images, and confirmed content values MAY differ from the references.
6. WHILE the viewport width is less than 1280 CSS pixels, THE Public_Website SHALL provide the supplied mobile or intermediate composition with a compact header, a keyboard- and pointer-operable navigation drawer, a single-column primary content flow, a responsive table or horizontally scrollable table container when tabular content exceeds the viewport, no horizontal page overflow caused by primary content, and interactive targets measuring at least 44 by 44 CSS pixels.
7. WHILE the viewport width is at least 1280 CSS pixels, THE Public_Website SHALL provide the supplied desktop composition with a horizontally centered content container no wider than 1280 CSS pixels and SHALL use the same multi-column count and section arrangement shown in the corresponding Stitch desktop reference.
8. WHILE the user agent reports `prefers-reduced-motion: reduce`, THE Public_Website SHALL set non-essential transition durations to 0 milliseconds and SHALL not run decorative animations, while retaining only motion required to communicate an essential state change.
9. WHEN a keyboard-operable control receives keyboard focus, THE Public_Website SHALL display a focus indicator at least 2 CSS pixels wide around the focused control, with a contrast ratio of at least 3:1 against adjacent colors, without clipping or obscuring the control label.

### Requirement 3: Homepage and public content experience

**User Story:** As a local Muslim, family, student, elder, or first-time visitor, I want the homepage to summarize the masjid and current activity, so that I can choose the next useful action quickly.

#### Acceptance Criteria

1. WHEN a visitor loads the homepage, THE Public_Website SHALL render the supplied Stitch homepage hero composition with a masjid introduction, a link to `/prayer-times`, and a link to `/about`.
2. WHEN the homepage is rendered and an Approved_Prayer_Record exists for the current date in Nelson_Local_Time, THE Public_Website SHALL render a next-prayer summary and daily prayer strip using only values from that Approved_Prayer_Record.
3. IF an Approved_Prayer_Record does not exist for the current date in Nelson_Local_Time, THEN THE Public_Website SHALL render a clearly labeled timetable-unavailable or Placeholder_Content state and SHALL not display a fabricated next prayer, countdown, Adhan value, or Iqama value.
4. WHEN the homepage is rendered, THE Public_Website SHALL render every Published_Content announcement and every Published_Content event whose event date is on or after the current date in Nelson_Local_Time as a summary with a link to its respective detail route.
5. IF a masjid visit detail is confirmed, THEN THE Public_Website SHALL render that detail in the homepage visit summary.
6. IF a masjid visit detail is missing or unconfirmed, THEN THE Public_Website SHALL render clearly labeled Placeholder_Content for that detail or omit the detail, and SHALL not present it as an official confirmed fact.
7. WHEN the homepage is rendered, THE Public_Website SHALL render a shared footer containing navigation links, confirmed contact information when available, and a link to `/prayer-times`.
8. WHEN a visitor selects a homepage announcement or event summary for Published_Content, THE Public_Website SHALL navigate to the corresponding published `/announcements/[slug]` or `/events/[slug]` detail page.
9. IF the announcement or event selected from the homepage is unpublished or unavailable at selection time, THEN THE Public_Website SHALL navigate to a clearly labeled content-unavailable or Placeholder_Content state and SHALL not display the unpublished content as published.
10. IF CMS-managed content for a homepage section is missing or empty, THEN THE Public_Website SHALL render clearly labeled Placeholder_Content for that section.
11. IF CMS-managed content for a homepage section exists, THEN THE Public_Website SHALL use that content for the applicable hero copy, section copy, announcements, events, images, calls to action, or visit details and SHALL not substitute hard-coded unconfirmed official claims.

### Requirement 4: About, events, announcements, and gallery routes

**User Story:** As a community member or neighbour, I want to learn about the masjid and discover activities, notices, and photographs, so that I can participate with accurate context.

#### Acceptance Criteria

1. THE Public_Website SHALL render the `/about` route with CMS-managed sections in this order: introduction, mission, values, facilities, services, welcoming message, and visit CTA.
2. IF Published_Content events exist, THEN THE Public_Website SHALL render the `/events` route with the Published_Content event designated as featured, upcoming events whose event date is on or after the current Nelson_Local_Time date, past events whose event date is before the current Nelson_Local_Time date, event categories, event dates, event descriptions, event locations, and a user-operable selection control for each event's published details.
3. WHEN a visitor selects an event timeframe or category, THE Public_Website SHALL display only Published_Content events that satisfy the selected timeframe or have the selected category assigned, and SHALL display an empty state when no Published_Content event matches the selection.
4. WHEN a visitor selects a Published_Content event detail, THE Public_Website SHALL navigate to and render the matching `/events/[slug]` route with the event title, date, category, description, location, and configured directions link only when the destination is approved.
5. THE Public_Website SHALL render the `/announcements` route with a pinned notice area containing Published_Content announcements designated as pinned, a notice listing containing each Published_Content announcement's title, category, and publication date, and a selected-notice detail area when a visitor selects a Published_Content announcement.
6. WHEN a visitor selects an announcement, THE Public_Website SHALL navigate to and render the matching `/announcements/[slug]` route with the selected Published_Content announcement's title, category, publication date, body, and configured contact link when that link is configured; IF no contact link is configured, THEN THE Public_Website SHALL render a visible placeholder or disabled control stating that no contact link is configured, and SHALL not load Draft_Content or Archived_Content.
7. THE Public_Website SHALL render the `/gallery` route with CMS-managed Published_Content image collections, controls for selecting collections, each image's caption and credit when supplied, and alternative text for each image.
8. WHEN a visitor selects a Published_Content gallery image, THE Public_Website SHALL open an accessible lightbox containing the selected image and its caption when supplied, and SHALL provide a close control operable by pointer and keyboard and the Escape key.
9. IF an Editorial_User attempts to publish an image with an absent or empty alternative-text field, THEN THE Sanity_Studio SHALL prevent publication and SHALL identify the alternative-text field as missing.
10. IF a visitor requests an event, announcement, or image that is not available as Published_Content, or applies an event timeframe, event category, or gallery collection selection with no matching Published_Content, THEN THE Public_Website SHALL display a not-found state for the individual request or an empty state for the selection, respectively, and SHALL not expose Draft_Content or Archived_Content within that not-found or empty state.

### Requirement 5: Sanity content management and editorial workflow

**User Story:** As an Editorial_User, I want to manage website content in the existing Sanity project, so that authorized community volunteers can update information without application-code changes.

#### Acceptance Criteria

1. THE Sanity_Studio SHALL connect to and use the existing Sanity_Project and SHALL not create a replacement Sanity project.
2. THE Sanity_Project SHALL define only the project-specific managed content types needed for site settings, page sections, navigation and footer settings, announcements, events, gallery images or collections, about content, contact and location content, SEO metadata, and prayer timetable records.
3. THE Sanity_Project SHALL identify the required fields for each managed content type, provide a description and validation rule for each managed field, apply slug rules to slug fields where present, provide preview labels, provide publication-date fields for content with publication state, and require descriptive alternative text for every managed image.
4. THE Sanity_Studio SHALL use Sanity's native draft/published workflow to allow an authorized Editorial_User to create and edit Draft_Content, preview Draft_Content, publish valid Draft_Content, unpublish Published_Content, and archive supported content.
5. WHEN an authorized Editorial_User previews Draft_Content, THE Sanity_Studio SHALL render the draft version to that user and SHALL keep the draft unavailable to unauthenticated public visitors.
6. IF content is Draft_Content or Archived_Content, THEN THE Public_Website SHALL exclude that content from all unauthenticated public responses and SHALL render only Published_Content.
7. WHEN an authorized Editorial_User publishes valid content, THE Public_Website SHALL make that content available to unauthenticated public visitors within the configured cache-revalidation interval, and the interval SHALL be no longer than 60 seconds when revalidation is enabled.
8. IF an Editorial_User attempts to publish content that fails a required validation rule, THEN THE Sanity_Studio SHALL identify every invalid field, SHALL prevent publication, and SHALL preserve the last successfully published version unchanged; IF no published version exists, THEN the content SHALL remain unavailable to unauthenticated public visitors.
9. IF cache revalidation fails, THEN THE Public_Website SHALL continue serving the last successfully propagated Published_Content, SHALL not expose failed or unpublished content, and SHALL provide a generic error state without requiring custom alerting or retry infrastructure.
10. WHEN an Editorial_User saves a managed content item after its initial creation, THE Sanity_Studio SHALL use Sanity's native revision history to retain the prior saved version and expose the saving Editorial_User and save timestamp; WHEN an authorized Editorial_User selects a retained revision, THE Sanity_Studio SHALL allow that revision to be restored as Draft_Content before publication.
11. THE Sanity_Studio SHALL use native Sanity access-control capabilities to enforce role-based access so that users without permission for a requested editorial or project-configuration action SHALL be denied that action.

### Requirement 6: FiANZ prayer timetable ingestion and source safety

**User Story:** As a person planning prayer attendance, I want official and traceable prayer information, so that the website does not mislead visitors with invented or unapproved times.

#### Acceptance Criteria

1. WHEN a FiANZ timetable source is first considered, THE FiANZ_Ingestion SHALL complete and document a Source_Investigation covering official source identity, structure, reliability, retrieval permission, available prayer fields, and suitability for automated retrieval or Manual_Timetable_Import before selecting an ingestion method.
2. IF the Source_Investigation finds automated retrieval unsuitable, unreliable, or not permitted, THEN THE FiANZ_Ingestion SHALL support Manual_Timetable_Import from the approved official source and SHALL not use an unofficial API or other unapproved retrieval method.
3. WHERE the Source_Investigation approves automated retrieval, THE FiANZ_Ingestion SHALL retrieve and accept prayer data only from the FiANZ source configured by the masjid project owner, and SHALL not retrieve prayer data from an unofficial FiANZ API, an unconfigured source, or a calculation service.
4. THE FiANZ_Ingestion SHALL record the source reference, retrieval or manual-import timestamp, source date, Nelson location context, source format version or identifier when supplied by the source, and Prayer_Source_Status for every imported Prayer_Record.
5. THE FiANZ_Ingestion SHALL normalize only source-supplied values for Fajr, Dhuhr, Asr, Maghrib, Isha, Jumu'ah, Adhan, Iqama, sunrise, and related fields present in the approved FiANZ source, and SHALL leave any absent or unavailable value unpopulated rather than calculate, interpolate, infer, or fabricate it.
6. IF the configured FiANZ source or Manual_Timetable_Import is unavailable, malformed, incomplete, or outside the configured freshness window, THEN THE FiANZ_Ingestion SHALL mark each affected Prayer_Record or value as `unavailable` or `invalid`, SHALL retain the failure reason for Editorial_User review, and SHALL not make the affected data eligible for approval or public display as an approved current record.
7. IF a Prayer_Record contains a valid date, Nelson_Local_Time context, source reference, and passes the Timetable_Contract, THEN THE Public_Website SHALL display the corresponding Approved_Prayer_Record with every source-supplied value that is present; IF an individual value is absent from the approved source, THEN THE Public_Website SHALL leave that value unpopulated while displaying the remaining approved values, and IF the record fails any required Timetable_Contract rule, THEN THE Public_Website SHALL not display the record as an approved current record.
8. IF no Approved_Prayer_Record is available for a requested date, THEN THE Public_Website SHALL display a clearly labeled unavailable or Placeholder_Content state and SHALL not populate the requested date by calculating, interpolating, inferring, fabricating, querying an unofficial API, or using any other fallback source.
9. WHEN a Prayer_Record is imported or manually entered, THE FiANZ_Ingestion SHALL keep it non-approved until an authorized Editorial_User explicitly authorizes the record; IF any unauthorized actor attempts to authorize any Prayer_Record, THEN THE FiANZ_Ingestion SHALL reject the authorization and preserve that Prayer_Record's prior approval state.
10. IF a prayer summary, table, countdown, or Jumu'ah card does not use an approved current record, THEN THE Public_Website SHALL display a label identifying the unavailable, placeholder, stale, invalid, or other applicable source state and SHALL not present its values as official current prayer times.

### Requirement 7: Prayer validation, approval, and display behavior

**User Story:** As a masjid administrator, I want to review imported timetable data before publication, so that visitors see only approved prayer information in the correct local time.

#### Acceptance Criteria

1. THE Sanity_Studio SHALL represent every imported Prayer_Record with exactly one Prayer_Source_Status and SHALL provide an approval history that records each successful approval decision, the responsible authorized Editorial_User, and the decision timestamp.
2. WHEN a Prayer_Record is imported or manually entered, THE Sanity_Studio SHALL assign the `pending` Prayer_Source_Status, keep the Prayer_Record unavailable to unauthenticated public visitors, and make it available for authorized Editorial_User review.
3. IF an actor without approval permission attempts to approve a Prayer_Record, THEN THE Sanity_Studio SHALL reject the action, retain the Prayer_Record's prior Prayer_Source_Status, and show an error indication that the actor is not authorized to approve the record.
4. WHEN a Prayer_Record is imported or edited, THE Sanity_Studio SHALL validate the record against the Timetable_Contract, including a valid Nelson local calendar date, the exact `Pacific/Auckland` timezone identifier, and each supplied time value in 24-hour `HH:mm` format from `00:00` through `23:59`; the validation SHALL require only fields supplied by the approved source and designated as required by the Timetable_Contract.
5. IF a Prayer_Record fails any validation in the Timetable_Contract before approval, THEN THE Sanity_Studio SHALL assign the `invalid` Prayer_Source_Status, prevent approval, keep the record unavailable to unauthenticated public visitors, and show a field-level reason for every failed validation.
6. WHEN an authorized Editorial_User approves a valid Prayer_Record, THE Sanity_Studio SHALL assign the `approved` Prayer_Source_Status and record the approval decision in the approval history.
7. WHEN one or more Approved_Prayer_Records have a date matching the requested date in Nelson_Local_Time, THE Public_Website SHALL use the record with the most recent approval decision timestamp for that date and SHALL supersede earlier approved records for the same date.
8. WHEN THE Public_Website displays an Approved_Prayer_Record, THE Public_Website SHALL display every supplied value for Fajr, Dhuhr, Asr, Maghrib, Isha, Adhan, Iqama, sunrise, and Jumu'ah with text labels, and SHALL distinguish source values from congregational values whenever both are supplied.
9. WHEN THE Public_Website displays next-prayer status or a countdown, THE Public_Website SHALL calculate it only from an Approved_Prayer_Record for the current Nelson_Local_Time date and the current Nelson_Local_Time clock.
10. IF no Approved_Prayer_Record has a date equal to the requested date in Nelson_Local_Time, THEN THE Public_Website SHALL display an `unavailable` status with unavailable-data messaging and SHALL not display prayer values, next-prayer status, or countdown values from an Approved_Prayer_Record for another date.
11. IF the Approved_Prayer_Record for the requested date is outside its valid date or configured freshness window, THEN THE Public_Website SHALL display a `stale` status with stale-data messaging and SHALL not use that record for next-prayer status or countdown calculations.
12. THE Public_Website SHALL use the `Pacific/Auckland` timezone for prayer date boundaries, requested-date matching, event date displays, and countdown calculations, regardless of the visitor's device timezone.
13. THE Public_Website SHALL provide daily and monthly timetable views in which every displayed prayer time has a text label, and SHALL keep both views usable below the desktop viewport width through responsive reflow or horizontal scrolling.

### Requirement 8: Contact, location, and message limitations

**User Story:** As a first-time visitor or community member, I want confirmed directions and a clear way to ask questions, so that I can contact the masjid without being promised an unavailable service.

#### Acceptance Criteria

1. WHEN a visitor requests `/contact`, THE Public_Website SHALL render each CMS-managed address, phone, email, visiting guidance, prayer-hour guidance, map or directions link, social link, and contact instruction under normal CMS value rendering if and only if the value is confirmed, and SHALL not invent details.
2. IF a contact or location value is unconfirmed, THEN THE Public_Website SHALL either omit that value or render it with a visible `Placeholder_Content` label adjacent to the value, and SHALL not present the value as an official masjid detail.
3. WHEN a visitor opens the contact form, THE Public_Website SHALL display required full-name, email-address, topic, and message fields, field-level validation feedback, and a submission status that identifies validation, acceptance-for-delivery, failure, or unavailability.
4. WHEN a visitor submits the contact form, THE Public_Website SHALL validate the full name as 1 to 120 characters, the email address as 3 to 254 characters with no whitespace and exactly one `@` separating non-empty local and domain parts, the topic as 1 to 120 characters, and the message as 1 to 5,000 characters, after trimming leading and trailing whitespace, on both the client and server before any delivery attempt.
5. IF any required field fails the validation limits or email syntax rules, THEN THE Public_Website SHALL reject the submission, SHALL show field-level feedback identifying each invalid field, SHALL retain the entered values, and SHALL not send the message to a Contact_Delivery_Provider.
6. IF no Contact_Delivery_Provider is configured, THEN THE Public_Website SHALL state clearly that contact submission and delivery are unavailable, SHALL not submit the message for delivery or claim that it was delivered, and SHALL show a configured alternative contact channel when one exists; IF no approved alternative contact channel exists, THEN THE Public_Website SHALL show a form-unavailable message and SHALL not show any alternative contact channel content.
7. WHEN a Contact_Delivery_Provider accepts a valid message, THE Public_Website SHALL show a submission status identifying that the message was accepted for delivery, SHALL not state or imply that delivery to the masjid or a human response has occurred, and SHALL not expose delivery credentials.
8. IF a Contact_Delivery_Provider rejects or fails a valid message, THEN THE Public_Website SHALL show a failure status and SHALL show a configured alternative contact channel when an approved channel exists; IF no approved alternative contact channel exists, THEN THE Public_Website SHALL show only the failure status and SHALL not show any alternative contact channel content.
9. THE Public_Website SHALL not persist contact message content in Sanity unless an explicit future requirement authorizes message storage.
10. IF a map destination, directions destination, social destination, or tracking service is both configured and approved by the project owner, THEN THE Public_Website SHALL render the corresponding external map embed, directions link, social link, or tracking script; IF the destination or service is not both configured and approved, THEN THE Public_Website SHALL not render the corresponding external map embed, directions link, social link, or tracking script.
11. THE initial contact form implementation SHALL use existing application and platform capabilities and SHALL not require Redis, a separate database, paid spam detection, or additional infrastructure.

### Requirement 9: Accessibility, SEO, performance, and content integrity

**User Story:** As a visitor using different abilities, devices, or search tools, I want an understandable and fast website, so that I can access community information without unnecessary barriers.

#### Acceptance Criteria

1. THE Public_Website SHALL expose semantic header, navigation, main-content, and footer landmarks where those regions are present; SHALL expose exactly one visible level-one page heading identifying the current route; SHALL give every link an accessible name that identifies its destination or action without relying on surrounding visual context; SHALL associate every form control with its accessible label; SHALL make every interactive control keyboard-operable; and SHALL associate every data-table cell with its applicable column or row header.
2. THE Public_Website SHALL provide alternative text that conveys the purpose of every meaningful image, and SHALL exclude every decorative image and decorative icon from the assistive-technology reading order.
3. THE Public_Website SHALL maintain a contrast ratio of at least 4.5:1 for normal text and at least 3:1 for large text and for each non-text user-interface control required for interaction against its adjacent background.
4. WHEN a visitor opens the mobile navigation drawer or gallery lightbox, THE Public_Website SHALL move keyboard focus into the opened overlay, SHALL keep keyboard focus within the overlay until it closes, and SHALL return focus to the control that opened the overlay when it closes.
5. THE Public_Website SHALL provide, for every public route, non-empty route-specific title and description metadata, a canonical URL identifying that route's canonical public URL, Open Graph metadata identifying that route, and Twitter or equivalent social-card metadata identifying that route; metadata SHALL not identify Sanity_Studio or a non-public preview route.
6. THE Public_Website SHALL generate a sitemap and robots response that list or permit crawling only of public, indexable routes and that exclude Sanity_Studio and all non-public preview routes.
7. THE Public_Website SHALL provide structured data that is parseable and conforms to the selected organization schema when confirmed organization details are available, SHALL make its values match those confirmed details, and SHALL omit that structured data when confirmed organization details are unavailable.
8. THE Public_Website SHALL document Lighthouse mobile performance score 90 or higher as a performance target for each of the home, prayer-times, about, events, announcements, gallery, and contact routes, and THE Production_Environment SHALL measure the target against a production build using production data fixtures and fixed test conditions; the target SHALL guide optimization and SHALL not block launch when mandatory launch checks pass.
9. THE Public_Website SHALL document Largest Contentful Paint below 2.5 seconds, Cumulative Layout Shift below 0.1, and Interaction to Next Paint below 200 milliseconds as performance targets for each of the home, prayer-times, about, events, announcements, gallery, and contact routes under the documented mobile performance test conditions; the targets SHALL guide optimization and SHALL not be absolute deployment blockers.
10. THE Public_Website SHALL render Sanity images at dimensions appropriate to the active viewport, SHALL use a modern image format when the source and requesting browser support that format, SHALL assign loading priority according to whether an image is required for the initial viewport, and SHALL reserve the image's rendered dimensions before its image data loads.
11. THE Public_Website SHALL render every user-visible date and time using the configured locale and SHALL interpret prayer dates, event dates, and countdown calculations using Nelson_Local_Time.
12. WHILE published output contains Placeholder_Content that an Editorial_User has not replaced with confirmed information, THE Public_Website SHALL display the corresponding Placeholder_Content label to visitors in the Production_Environment.
13. BEFORE launch, THE Production_Environment SHALL require successful accessibility, responsive-behavior, route-correctness, content-safety, functional-correctness, security, type-check, lint, and production-build validation checks; documented performance targets SHALL be measured and recorded separately and SHALL not replace or weaken those mandatory launch checks.

### Requirement 10: Security, privacy, environment, and deployment

**User Story:** As a project owner, I want a secure and maintainable deployment, so that the public website and editorial data remain protected within the available budget.

#### Acceptance Criteria

1. WHEN a production deployment is initiated, THE Production_Environment SHALL deploy the Public_Website through Vercel using a production build of the Next.js application.
2. THE Production_Environment SHALL use the existing Sanity_Project identifier, dataset, API configuration, and server-only credentials supplied through environment variables.
3. THE Production_Environment SHALL define separate documented values for public Sanity configuration, server-only Sanity credentials, FiANZ source configuration, contact delivery configuration when enabled, site URL, timezone, and preview or revalidation secrets only for each enabled integration.
4. THE Public_Website SHALL prevent server-only credentials, preview or revalidation secrets, and Contact_Delivery_Provider credentials from entering browser bundles, rendered HTML, logs, or client-visible error messages.
5. THE Public_Website SHALL validate and sanitize every CMS response, imported or manually entered source record, route parameter, query parameter, and contact-form field before using it for rendering, routing, storage, or delivery.
6. THE Public_Website SHALL apply generic input-size and request-error handling to contact submissions without requiring rate-limiting infrastructure, custom spam infrastructure, or a separate service for the initial launch.
7. IF a contact submission cannot be validated or delivered, THEN THE Public_Website SHALL reject or report the applicable validation, unavailable, or failure state, and SHALL not report the submission as accepted or delivered.
8. THE Public_Website SHALL return a Content-Security-Policy header on every public HTML response.
9. IF a required external asset cannot operate under the Content-Security-Policy, THEN THE Production_Environment SHALL document the asset, permitted source, and risk-based exception before production deployment.
10. THE Production_Environment SHALL use HTTPS for every public route, Sanity preview or revalidation access path, and configured Contact_Delivery_Provider endpoint.
11. WHEN an unhandled server error occurs, THE Public_Website SHALL return a generic error response that omits stack traces, secret values, credentials, contact message content, and internal paths, and SHALL record a server-side diagnostic entry identifying the failure category, occurrence time, and affected route without recording prayer-source credentials or secret values.
12. THE Production_Environment SHALL provide documented build, preview, production, cache-revalidation, rollback, backup, and generic incident-response procedures, and each procedure SHALL specify its trigger, responsible role, required steps, and completion verification without requiring a custom alerting or incident platform.
13. WHEN a build is promoted to production, THE Production_Environment SHALL require successful dependency, type-check, lint, build, accessibility, route, content-safety, and security validation checks before completing the promotion; performance measurements SHALL be recorded as documented targets and SHALL not be treated as absolute deployment blockers.

### Requirement 11: Phased delivery and budget-conscious operation

**User Story:** As a project owner, I want a phased implementation that prioritizes trustworthy core information, so that the website can launch within budget and expand safely.

#### Acceptance Criteria

1. THE Delivery_Plan SHALL define Phase 1 as the website foundation, shared Stitch-aligned shell, every required public listing and detail route specified in Requirement 1, all public pages, responsive Stitch-aligned layouts, confirmed or clearly labeled Placeholder_Content for unconfirmed site content, essential Sanity schemas and Sanity_Studio access, and production deployment foundations.
2. THE Delivery_Plan SHALL define Phase 2 as the conditional FiANZ source investigation, FiANZ_Ingestion or Manual_Timetable_Import, prayer validation and approval, current and monthly timetable displays, freshness states, and dependent homepage prayer summaries, and THE Delivery_Plan SHALL place Phase 2 after Phase 1.
3. THE Delivery_Plan SHALL define Phase 3 as optional configured integrations and refinements, including Contact_Delivery_Provider, approved map or social destinations, editorial preview improvements, analytics if explicitly approved, and performance refinement, and THE Delivery_Plan SHALL place Phase 3 after Phase 2.
4. WHEN a finished deliverable assigned to a phase is exposed, THE Public_Website SHALL make that deliverable usable whether or not the phase is marked complete and without depending on any later phase.
5. IF an integration assigned to a completed phase is incomplete, THEN THE Public_Website SHALL show a clearly labeled Placeholder_Content or limited state and SHALL not indicate that the integration is operational.
6. WHEN a new paid or duplicate infrastructure item is proposed for the core launch, THE Implementation SHALL document a reuse assessment covering the existing Sanity_Project, Vercel hosting, supplied assets, shared React components, Tailwind tokens, shadcn/ui primitives, and Lucide icons before the item is added.
7. IF a paid prayer-calculation service, paid map service, paid form service, new database, new hosting platform, or new CMS project is proposed for the core launch without explicit project-owner approval, THEN THE Implementation SHALL not add that service or project.
8. THE Delivery_Plan SHALL identify, for each phase, one owner, the acceptance evidence, each unresolved content dependency, and one rollback condition.
9. IF an optional third-party integration is enabled, THEN THE Production_Environment SHALL have a recorded operational cost and usage review completed before enablement, and the review SHALL identify the provider, expected usage, applicable quotas or limits, and the estimated cost basis.
10. THE Project_Documentation SHALL provide an editorial handoff with separate instructions for content replacement, Placeholder_Content removal, prayer source investigation and approval, manual timetable import when applicable, image alternative text, announcement publication, event expiry, and contact-channel configuration.
