# Prayer timetable import (FiANZ, Nelson)

## Status

The importer and the editor approval workflow are implemented and tested. It is
**ready for real-data testing, not yet for public use**. Nothing has been
published from this importer yet. See "Before real data" below.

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
**manual structured import**. An editor copies the official monthly table for
Nelson into a JSON input file. The importer validates it and writes a draft. This
is the fallback for sources that cannot be scraped reliably and permissibly.

There is no scheduled importer and no automated scraper.

## How the importer works

Input file → parse → validate → plan → draft in Sanity.

| Stage | File | Responsibility |
|---|---|---|
| Input | `src/lib/prayer-import/input.ts` | Checks the JSON file's shape and field types. |
| Parse | `src/lib/prayer-import/parse.ts` | Reads the official table layout. Rejects a wrong city, missing heading, bad rows, wrong column count, and unknown weekdays. |
| Validate | `src/lib/prayer-import/validate.ts` | Real dates only, 12-hour times converted to 24-hour, duplicates, missing days, out-of-order prayer times, and weekday mismatches (warnings). |
| Plan | `src/lib/prayer-import/plan.ts` | Decides what to write. Only draft IDs are written. |
| Command | `src/lib/prayer-import/command.ts`, `scripts/prayer-import.ts` | Runs the steps in order and asks for confirmation. |
| Write | `src/lib/prayer-import/sanity-draft.ts` | The only Sanity write. It refuses any ID that is not a draft. |

Any error blocks the whole import. Nothing is partly imported or repaired.

## Import command

### Input file

Create a JSON file with these five fields. Copy `heading` and `tableText` from the
official page without editing the values.

| Field | Type | Rule |
|---|---|---|
| `city` | string | Must be `Nelson` (case-insensitive). Any other city is refused. |
| `year` | integer | 2024 to 2100. |
| `month` | integer | 1 to 12. |
| `heading` | string | The title line of the official table, including the month and year. The parser checks that it names Nelson and the same month and year as `year` and `month`. |
| `tableText` | string | The table rows, one per day. Each row has 8 cells: day, weekday, then six times (Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha). Rows are separated by new lines. |

Example (`docs/prayer-import-example.json`). This file is **illustrative test data
only**. Its times are not official Nelson prayer times and must never be
published:

```json
{
  "_comment": "ILLUSTRATIVE TEST DATA ONLY. NOT official Nelson prayer times. Do not publish. Replace the heading and tableText with the official FiANZ Nelson table for the real month before any real import.",
  "city": "Nelson",
  "year": 2027,
  "month": 2,
  "heading": "Prayer Timetable - Nelson, New Zealand — February 2027 (ILLUSTRATIVE TEST DATA, NOT OFFICIAL)",
  "tableText": "| 1 | Mon | 04:40 AM | 06:30 AM | 01:30 PM | 05:20 PM | 08:30 PM | 10:20 PM |\n| 2 | Tue | ... (28 rows in total) ... |"
}
```

The snippet above is shortened for display. Do not copy it as input. The real
example file, `docs/prayer-import-example.json`, contains all 28 rows for
February 2027 and is valid input. The `_comment` field is ignored by the importer.

### Running the command

From the project root:

```
npm run prayer:import -- docs/prayer-import-example.json
```

The script loads `.env.local` if that file exists
(`node --env-file-if-exists=.env.local`). Path arguments are relative to the
project root. Run the command with the path to your own input file in place of
the example.

### What the command does, in order

1. **Reads and checks the input file.** A missing file, invalid JSON, or a field
   with the wrong type stops the command. It lists each problem and writes nothing.
2. **Validates the whole month offline.** No network call is made and no token is
   read at this step. A blocked result prints the month, the location, the record
   count, and each error or warning, then exits with code 1. Nothing is written.
3. **Requires `SANITY_API_WRITE_TOKEN`.** This check runs only for valid input. If
   the variable is missing or blank, the command stops with a message and writes
   nothing.
4. **Checks for an existing draft** (read-only). The check uses the draft ID
   `drafts.prayer-timetable-nelson-YYYY-MM`.
5. **Prints a summary** and asks for confirmation:
   - Month, location, record count, and warnings (each listed).
   - Whether an existing draft was found.
   - A reminder that the published document is not changed.
6. **Waits for confirmation.** See the next section.
7. **Writes a draft** (only after a `yes`), then prints the draft ID and the
   Studio review steps.

### Confirmation prompt

The prompt is:

```
Type "yes" to create the draft, anything else to cancel:
```

Only the exact word `yes` confirms. Surrounding spaces are ignored. Any other
answer, including `y`, `Yes`, `YES`, `yes please`, or an empty line, cancels the
import and prints `Cancelled. Nothing was written.` Pressing Enter by mistake
therefore never writes to Sanity.

Note: the word check is case-sensitive, so `Yes` is not accepted.

### Local token requirement

`SANITY_API_WRITE_TOKEN` is required only to write a draft. It must be a Sanity
write token for project `9s8odfhd`, dataset `production`.

- Put it in `.env.local` on your own machine, or set it in the shell for one run.
  `.env*` files are ignored by Git. Never commit the token.
- The token is never printed. Error messages name the variable, not its value.
- Do not prefix it with `NEXT_PUBLIC_`. It must stay server-side.
- Validation runs before the token is read. Invalid input never needs a token.

This document does not cover creating or configuring the token in Vercel. The
Vercel configuration is a separate decision and is not needed for the import
command, which runs on a local machine.

## Validation rules and failure behaviour

A blocked import writes **nothing**. The published timetable is unchanged.

### Errors that block an import

- The city is not Nelson.
- The heading is missing, or it does not name Nelson and the requested month and year.
- The month in the source table does not match `year` and `month` in the input.
- A row has the wrong number of cells (expected 8), or the weekday is not recognised.
- A day date is impossible for the month (for example 31 February), or a date
  appears twice.
- A month has missing days.
- A time is not a valid 12-hour time, or a row has a missing or unreadable time.
- Prayer times within one day are out of order (Fajr, Sunrise, Dhuhr, Asr,
  Maghrib, Isha must increase). This usually means a misread table.

The command reports each error with the row number or date where possible.

### Warnings that do not block

- A printed weekday does not match the real weekday for that date. The draft is
  still created, and the warning is stored in the draft's **Import validation**
  section. Check these rows against the official table before publishing.

### Times and timezone

Times are converted from 12-hour to 24-hour `HH:mm`, in Nelson local time
(`Pacific/Auckland`). Daylight saving is handled by the website, not the importer.

## Draft-only behaviour

- The importer writes only **draft** documents (IDs starting with `drafts.`). It
  refuses any other ID, including the published ID.
- **Imports never publish automatically.** A draft does not change the public site.
- **Imports never overwrite a published document.** The published document
  `prayer-timetable-nelson-YYYY-MM` is read for nothing and written to never.
- **If a draft already exists** for the month, the new import is stored as a
  separate review draft, `prayer-timetable-nelson-YYYY-MM-review-<batch>`. The
  batch ID is `cli-` followed by the import time in ISO format. The editor's existing
  draft is not replaced. The command reports this before asking for confirmation.

The Sanity document contains the source name and URL, the import time, the batch
ID, the validation status and warnings, and one row per day. It does not store an
approval history or an approver. Those are not implemented.

## Staff review and publishing in Sanity Studio

1. Open **Sanity Studio** at `/admin` on the website, signed in with an account
   that has editor access.
2. Find **Prayer timetable (Nelson, monthly)**. The new draft is shown as
   unpublished. If a review draft was created, it appears as a separate document.
3. Open the **Import validation** section. `passed` means no warnings.
   `passed-with-warnings` means review each warning first.
4. Compare the values against the official FiANZ table for Nelson. Check at least
   the first day, a day near the middle of the month, and the last day.
5. Set **Last verified** to the date you checked the values.
6. Click **Publish**. The public pages show the new month after the site cache
   refreshes, which takes at most about one minute. A configured Sanity webhook
   refreshes it sooner. The webhook was not verified for this document type in
   this milestone.

If the values do not match the official table, do not publish. Correct the
draft in Studio, or delete it and run the import again with a corrected input
file.

**Nothing is published automatically.** Publishing is a manual step in Studio.

## Handling an invalid or failed import

| Situation | What happens | What to do |
|---|---|---|
| Invalid input file (bad JSON, wrong field type) | Command stops before validation. Nothing is written. | Fix the file and run the command again. |
| Validation errors | Command prints each error and exits with code 1. Nothing is written. | Correct the copied text or the fields, then run again. Check the source table for misreads. |
| Token missing | Command stops after validation. Nothing is written. | Set `SANITY_API_WRITE_TOKEN` in `.env.local` or the shell, then run again. |
| You do not type exactly `yes` | Command cancels. Nothing is written. | Run again if the import is wanted. |
| Sanity rejects the request (for example, a bad token) | Command prints a generic message with the error name only. Nothing is published. | Check the token is a write token for project `9s8odfhd`, dataset `production`, then run again. |
| Existing editor draft | A separate review draft is created. The editor's draft is kept. | Compare both drafts in Studio, then publish one and delete the other. |
| A published timetable already exists | The published document is not changed. Studio still shows the published version. | Nothing needed. The public site keeps showing the published values. |

If an import fails part way, check Studio for a draft with the batch ID. Only
drafts can be created by the command, so deleting a stray draft in Studio is
safe. Do not edit or delete the published document as part of recovery unless
an editor has decided to change the published timetable.

## Sanity data model

`prayerTimetable` (`src/sanity/schemas/prayer-timetable.ts`). One document per
Nelson month. The published ID is `prayer-timetable-nelson-YYYY-MM`.

Fields: location, year, month, timezone (`Pacific/Auckland`), source name and URL,
import batch, imported-at, last verified, validation status and warnings, and a
list of daily rows (date, Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha). Source and
provenance fields are read-only for editors.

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
| `SANITY_API_WRITE_TOKEN` | Local `.env.local` or shell only (Vercel not configured for this) | Write draft timetables. Needed only when the import command runs. Never prefix with `NEXT_PUBLIC_`. |
| `SANITY_REVALIDATE_SECRET` | Existing | Webhook signature. |
| `NEXT_PUBLIC_DEMO_MODE` | Existing | `true` only for the demo deployment. |

No new public variables were added.

## Testing

Unit tests use Node's built-in test runner. No test dependency was added. The
tests use source text copied from the official page for Auckland and a fake
Sanity client. They do not call FiANZ or Sanity.

```
npm run test              # all unit tests, including the Nelson date tests
npm run typecheck:tests   # type-check the test code
npm run lint
npx tsc --noEmit          # type-check the app
```

## Before real data

1. Copy the official Nelson table for a real month from `fianz.com/prayer-times/`
   (city Nelson, the month selected) into an input file, and confirm it parses and
   validates.
2. Compare several published days against the official page by hand.
3. Set `SANITY_API_WRITE_TOKEN` in `.env.local` on the operator's machine, then run
   one import to a draft. Confirm the editor workflow in Studio.
4. Have the masjid confirm that FiANZ is the timetable they intend to publish.
5. Decide who is the authorised editor for publishing.

Not implemented: a scheduled or protected import endpoint, an automated source
fetch, approval history, and Iqama or Jumu'ah times (not published by the source).
