/**
 * Source text for tests. The January 2027 rows are copied from the official
 * FiANZ page for Auckland (the page's default city), so the parser is tested
 * against the real layout. No value here is used as a Nelson timetable.
 */

export const HEADING = "Prayer Timetable - Auckland, New Zealand — January 2027";

export const AUCKLAND_JAN_2027_ROWS = [
  "| 1 | Fri | 04:14 AM | 06:06 AM | 01:24 PM | 05:16 PM | 08:43 PM | 10:35 PM |",
  "| 2 | Sat | 04:15 AM | 06:06 AM | 01:25 PM | 05:16 PM | 08:44 PM | 10:34 PM |",
  "| 3 | Sun | 04:16 AM | 06:07 AM | 01:25 PM | 05:17 PM | 08:44 PM | 10:34 PM |",
  "| 4 | Mon | 04:17 AM | 06:08 AM | 01:26 PM | 05:17 PM | 08:44 PM | 10:34 PM |",
  "| 5 | Tue | 04:18 AM | 06:08 AM | 01:26 PM | 05:18 PM | 08:44 PM | 10:34 PM |",
  "| 6 | Wed | 04:19 AM | 06:09 AM | 01:27 PM | 05:18 PM | 08:44 PM | 10:34 PM |",
  "| 7 | Thu | 04:20 AM | 06:10 AM | 01:27 PM | 05:18 PM | 08:44 PM | 10:33 PM |",
  "| 8 | Fri | 04:21 AM | 06:11 AM | 01:27 PM | 05:19 PM | 08:44 PM | 10:33 PM |",
  "| 9 | Sat | 04:23 AM | 06:12 AM | 01:28 PM | 05:19 PM | 08:44 PM | 10:33 PM |",
  "| 10 | Sun | 04:24 AM | 06:13 AM | 01:28 PM | 05:19 PM | 08:44 PM | 10:32 PM |",
  "| 11 | Mon | 04:25 AM | 06:14 AM | 01:29 PM | 05:20 PM | 08:43 PM | 10:32 PM |",
  "| 12 | Tue | 04:27 AM | 06:15 AM | 01:29 PM | 05:20 PM | 08:43 PM | 10:31 PM |",
  "| 13 | Wed | 04:28 AM | 06:16 AM | 01:30 PM | 05:20 PM | 08:43 PM | 10:30 PM |",
  "| 14 | Thu | 04:29 AM | 06:17 AM | 01:30 PM | 05:21 PM | 08:43 PM | 10:30 PM |",
  "| 15 | Fri | 04:31 AM | 06:18 AM | 01:30 PM | 05:21 PM | 08:42 PM | 10:29 PM |",
  "| 16 | Sat | 04:32 AM | 06:19 AM | 01:31 PM | 05:21 PM | 08:42 PM | 10:28 PM |",
  "| 17 | Sun | 04:33 AM | 06:20 AM | 01:31 PM | 05:21 PM | 08:42 PM | 10:28 PM |",
  "| 18 | Mon | 04:35 AM | 06:21 AM | 01:31 PM | 05:22 PM | 08:41 PM | 10:27 PM |",
  "| 19 | Tue | 04:36 AM | 06:22 AM | 01:32 PM | 05:22 PM | 08:41 PM | 10:26 PM |",
  "| 20 | Wed | 04:38 AM | 06:23 AM | 01:32 PM | 05:22 PM | 08:40 PM | 10:25 PM |",
  "| 21 | Thu | 04:39 AM | 06:24 AM | 01:32 PM | 05:22 PM | 08:40 PM | 10:24 PM |",
  "| 22 | Fri | 04:41 AM | 06:25 AM | 01:32 PM | 05:22 PM | 08:39 PM | 10:23 PM |",
  "| 23 | Sat | 04:42 AM | 06:26 AM | 01:33 PM | 05:22 PM | 08:39 PM | 10:22 PM |",
  "| 24 | Sun | 04:44 AM | 06:27 AM | 01:33 PM | 05:23 PM | 08:38 PM | 10:21 PM |",
  "| 25 | Mon | 04:45 AM | 06:28 AM | 01:33 PM | 05:23 PM | 08:38 PM | 10:20 PM |",
  "| 26 | Tue | 04:47 AM | 06:30 AM | 01:33 PM | 05:23 PM | 08:37 PM | 10:19 PM |",
  "| 27 | Wed | 04:48 AM | 06:31 AM | 01:34 PM | 05:23 PM | 08:36 PM | 10:18 PM |",
  "| 28 | Thu | 04:50 AM | 06:32 AM | 01:34 PM | 05:23 PM | 08:36 PM | 10:17 PM |",
  "| 29 | Fri | 04:51 AM | 06:33 AM | 01:34 PM | 05:23 PM | 08:35 PM | 10:16 PM |",
  "| 30 | Sat | 04:53 AM | 06:34 AM | 01:34 PM | 05:23 PM | 08:34 PM | 10:15 PM |",
  "| 31 | Sun | 04:55 AM | 06:35 AM | 01:34 PM | 05:23 PM | 08:33 PM | 10:13 PM |",
];

/** Builds a full source text as the importer would receive it. */
export function sourceText(heading: string, rows: string[]): string {
  return [heading, "| Day | Day | Fajr | Sunrise | Zuhr | Asr | Maghrib | Isha |", ...rows].join("\n");
}
