import { defineField, defineType } from "sanity";

/**
 * Monthly Nelson prayer timetable from the official FiANZ source.
 *
 * One document per calendar month, with the published ID
 * `prayer-timetable-nelson-YYYY-MM`. The importer writes only the draft
 * (`drafts.` prefix). An editor publishes the draft to make it official. The
 * published document is the only one the website reads, and it is never changed
 * by an import.
 *
 * Fields follow what the FiANZ table publishes. There is no Iqama or Jumu'ah
 * field, because the source does not provide them.
 */

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const timeField = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "string",
    description: "24-hour time, HH:mm, Nelson local time.",
    validation: (rule) =>
      rule.required().regex(TIME_PATTERN, { name: "24-hour HH:mm" }).error(`${title} must be a valid 24-hour time (HH:mm).`),
  });

export const prayerTimetable = defineType({
  name: "prayerTimetable",
  title: "Prayer timetable (Nelson, monthly)",
  type: "document",
  fields: [
    defineField({
      name: "location",
      title: "Location",
      type: "string",
      initialValue: "Nelson, New Zealand",
      readOnly: true,
    }),
    defineField({
      name: "year",
      title: "Year",
      type: "number",
      validation: (rule) => rule.required().integer().min(2024).max(2100),
    }),
    defineField({
      name: "month",
      title: "Month",
      type: "number",
      validation: (rule) => rule.required().integer().min(1).max(12),
    }),
    defineField({
      name: "timezone",
      title: "Timezone",
      type: "string",
      initialValue: "Pacific/Auckland",
      readOnly: true,
    }),
    defineField({
      name: "sourceName",
      title: "Source name",
      type: "string",
      initialValue: "FiANZ (Federation of Islamic Associations of New Zealand)",
      readOnly: true,
    }),
    defineField({
      name: "sourceUrl",
      title: "Source URL",
      type: "url",
      initialValue: "https://fianz.com/prayer-times/",
      readOnly: true,
    }),
    defineField({
      name: "importBatch",
      title: "Import batch",
      type: "string",
      description: "Identifier of the import that created this draft. Empty for manually entered records.",
      readOnly: true,
    }),
    defineField({
      name: "importedAt",
      title: "Imported at",
      type: "datetime",
      description: "When the source was read by the importer.",
      readOnly: true,
    }),
    defineField({
      name: "lastVerifiedAt",
      title: "Last verified",
      type: "datetime",
      description: "Set by the editor when the values were checked against the source.",
    }),
    defineField({
      name: "validation",
      title: "Import validation",
      type: "object",
      description: "Result of the importer's checks. Warnings should be reviewed before publishing.",
      readOnly: true,
      fields: [
        defineField({ name: "status", title: "Status", type: "string", options: { list: ["passed", "passed-with-warnings"] } }),
        defineField({ name: "warnings", title: "Warnings", type: "array", of: [{ type: "string" }] }),
      ],
    }),
    defineField({
      name: "days",
      title: "Daily times",
      type: "array",
      validation: (rule) => rule.required().min(28).max(31),
      of: [
        {
          type: "object",
          name: "prayerDay",
          fields: [
            defineField({
              name: "date",
              title: "Date",
              type: "date",
              validation: (rule) => rule.required(),
            }),
            timeField("fajr", "Fajr"),
            timeField("sunrise", "Sunrise"),
            timeField("dhuhr", "Dhuhr (Zuhr)"),
            timeField("asr", "Asr"),
            timeField("maghrib", "Maghrib"),
            timeField("isha", "Isha"),
          ],
          preview: { select: { title: "date", subtitle: "dhuhr" } },
        },
      ],
    }),
  ],
  preview: {
    select: { year: "year", month: "month" },
    prepare({ year, month }) {
      const name = month ? new Date(Date.UTC(2000, month - 1, 1)).toLocaleString("en-NZ", { month: "long", timeZone: "UTC" }) : "Unknown month";
      return { title: `Nelson prayer timetable, ${name} ${year ?? ""}`.trim(), subtitle: "FiANZ source, pending review until published" };
    },
  },
});
