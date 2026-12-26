import { defineField, defineType } from "sanity";

/** Community event. Publication state is handled by Sanity's draft/published workflow. */
export const event = defineType({
  name: "event",
  title: "Event",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      description: "Public event title.",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "slug",
      title: "URL slug",
      type: "slug",
      description: "Used in the event address, /events/[slug]. Generated from the title.",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "summary",
      title: "Summary",
      type: "text",
      rows: 3,
      description: "Short description shown on the events listing.",
      validation: (rule) => rule.required().max(300),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Community gathering", value: "community" },
          { title: "Educational", value: "educational" },
          { title: "Family activity", value: "family" },
          { title: "Ramadan and Eid", value: "ramadan-eid" },
          { title: "Youth", value: "youth" },
        ],
        layout: "dropdown",
      },
    }),
    defineField({
      name: "startsAt",
      title: "Start date and time",
      type: "datetime",
      description: "Interpreted in Nelson local time (Pacific/Auckland).",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "endsAt",
      title: "End date and time",
      type: "datetime",
      validation: (rule) =>
        rule.custom((end, context) => {
          const start = (context.document?.startsAt as string | undefined) ?? undefined;
          if (!end || !start) return true;
          return new Date(end) >= new Date(start) || "End must be on or after the start time.";
        }),
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "string",
      description: "Leave empty until the venue is confirmed. Do not enter placeholder venues.",
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "string",
          description: "Describe what the image shows. Required for every image.",
          validation: (rule) => rule.required().min(5).error("Alternative text is required for event images."),
        }),
      ],
    }),
    defineField({
      name: "body",
      title: "Details",
      type: "array",
      of: [{ type: "block" }],
    }),
  ],
  orderings: [
    {
      title: "Start date, soonest first",
      name: "startsAtAsc",
      by: [{ field: "startsAt", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "startsAt", media: "image" },
    prepare({ title, subtitle, media }) {
      return {
        title: title || "Untitled event",
        subtitle: subtitle ? new Date(subtitle).toLocaleString("en-NZ", { timeZone: "Pacific/Auckland" }) : "No date set",
        media,
      };
    },
  },
});
