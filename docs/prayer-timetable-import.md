# Prayer timetable import (FiANZ, Nelson)

## Status

Milestone 2 delivers a tested importer and an editor approval workflow. It is
**ready for real-data testing, not yet for public use** (see "Before real data"
below).

## Source investigation

Source: `https://fianz.com/prayer-times/`

- **Permitted to read:** `robots.txt` has no rule that blocks the page.
- **Rendering:** the timetable for the page's default city (Auckland) is in the
  server-rendered HTML. No JavaScript is needed for that table.
- **Nelson is selectable**, but choosing a city or month runs a request through
  the WordPress endpoint `admin-ajax.php` (action `cpt_get_view`) with a
  per-page nonce. FiANZ publishes no documentation or permission for calling it
  directly, and it could change without notice.
- **Fields published:** Fajr, Sunrise, Zuhr (Dhuhr), Asr, Maghrib, Isha.
  **Iqama and Jumu'ah are not published** and are not stored.

**Decision:** the importer does not call `cpt_get_view`. The production path is a
**manual structured import**: an editor copies the official monthly table for
Nelson into the importer, which validates it and writes a draft. This is the
fallback the project brief permits for sources that cannot be scraped reliably
and permissibly.

## How the importer works

Source text → parse → validate → plan → draft in Sanity.

| Stage | File | Responsibility |
|---|---|---|
| Parse | `src/lib/prayer-import/parse.ts` | Reads the official table layout. Rejects wrong city, missing heading, bad rows, wrong column count, unknown weekday. |
| Validate | `src/lib/prayer-import/validate.ts` | Real dates only, 12-hour times converted to 24-hour, duplicates, missing days, out-of-order prayer times, weekday mismatches (warnings). |
| Plan | `src/lib/prayer-import/plan.ts` | Decides what to write. Never a published ID. Blocked imports write nothing. |
| Run | `src/lib/prayer-import/run.ts` | Runs the three stages and returns a plain-language summary. |
| Write | `src/sanity/prayer-import-write.ts` | The only Sanity write. Server-only. Uses `SANITY_API_WRITE_TOKEN`. |

Any error blocks the whole import. Nothing is partly imported or repaired.

## Sanity data model

`prayerTimetable` (new schema, `src/sanity/schemas/prayer-timetable.ts`). One
document per Nelson month, with ID `prayer-timetable-nelson-YYYY-MM`.

Fields: location, year, month, timezone (`Pacific/Auckland`), source name and URL,
import batch, imported-at, last verified, validation status and warnings, and a
list of daily rows (date, Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha).

Source and provenance fields are read-only for editors.

## Importer command (local)

The importer library is tested but has no command-line entry point yet. To run
an import, an operator calls `runImport` with the pasted table text. The write is
performed by `writeDraftFromPlan`. A command or protected endpoint for this is
the next step and is intentionally not added until real-data testing confirms
the workflow (see "Before real data").

## How an editor approves a timetable

1. Open **Sanity Studio** (`/admin`) and find **Prayer timetable (Nelson, monthly)**.
   The importer's draft appears as a **draft** (marked unpublished).
2. Check the **Import validation** section. Status `passed` means no warnings.
   `passed-with-warnings` means review the listed warnings first.
3. Compare several days against the official FiANZ table for Nelson. Compare
   the first day, a day near the middle of the month, and the last day.
4. Fill in **Last verified** with today's date once the values match.
5. Click **Publish**. The timetable becomes public once the site's content cache
   refreshes. The cache is at most about one minute. A configured Sanity webhook
   (see the revalidation route) refreshes it sooner. The webhook was not tested
   for this document type in this milestone.

**Nothing is published automatically.** A draft does not change the public site.

## How failed imports are handled

- A blocked import writes **nothing**. The published timetable stays as it was.
- The operator receives the list of errors, each with a row number or date where
  possible, and a plain-language summary that says the published timetable is
  unchanged.
- If an editor already has an unpublished draft for the month, the new import is
  stored as a separate review draft (`...-review-<batch>`), so the editor's work
  is never overwritten.

## Website behaviour

- The homepage and the prayer page read only the **published** monthly
  document for the current Nelson date.
- With approved data, the approved values are shown and labelled as approved.
- With no approved data and demo mode on, the illustrative demo timetable is
  shown with its "not official" labels. Approved values always take precedence.
- With no approved data and demo mode off, the production empty state is shown.
- Approved and demo values are never mixed in one day.

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `SANITY_API_WRITE_TOKEN` | Server only (Vercel, local `.env.local`) | Write draft timetables. Needed only when an import is run. Never prefix with `NEXT_PUBLIC_`. |
| `SANITY_REVALIDATE_SECRET` | Existing | Webhook signature. Already required. |
| `NEXT_PUBLIC_DEMO_MODE` | Existing | `true` only for the demo deployment. |

No new public variables were added.

## Testing

Unit tests use Node's built-in test runner. No test dependency was added.

```
npm run test            # 36 unit tests, no network, mocked source text
npm run typecheck:tests # type-check the test code
npm run lint
npx tsc --noEmit        # type-check the app
```

The tests use source text copied from the official page for Auckland. They do
**not** call FiANZ and do not use any value as a Nelson timetable.

## Before real data

1. Copy the official Nelson table for a real month from `fianz.com/prayer-times/`
   (city Nelson, the month selected) into the importer, and confirm it parses and
   validates against the real page.
2. Compare several published days against the official page by hand.
3. Set `SANITY_API_WRITE_TOKEN` in Vercel and locally, and run one import to a
   draft. Confirm the editor workflow in Studio.
4. Have the masjid confirm that FiANZ is the timetable they intend to publish.
5. Decide who is the authorised editor for publishing.

Not done in this milestone: a scheduled or protected import endpoint, an
automated source fetch, and Iqama or Jumu'ah times (not published by the source).
