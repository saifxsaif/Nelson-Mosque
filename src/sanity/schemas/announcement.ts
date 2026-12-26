import { defineField, defineType } from "sanity";

/** Community announcement. Published items appear on /announcements and /announcements/[slug]. */
export const announcement = defineType({
  name: "announcement",
  title: "Announcement",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "slug",
      title: "URL slug",
      type: "slug",
      description: "Used in the address, /announcements/[slug].",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Important notice", value: "important" },
          { title: "Education", value: "education" },
          { title: "Community", value: "community" },
          { title: "Volunteers", value: "volunteers" },
        ],
        layout: "dropdown",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "publishedAt",
      title: "Publication date",
      type: "datetime",
      description: "Shown to visitors as the date the announcement was posted.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "pinned",
      title: "Pin to top",
      type: "boolean",
      description: "Pinned announcements appear in the pinned notice area on /announcements.",
      initialValue: false,
    }),
    defineField({
      name: "summary",
      title: "Summary",
      type: "text",
      rows: 2,
      validation: (rule) => rule.required().max(300),
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "array",
      of: [{ type: "block" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "contactLink",
      title: "Contact link",
      type: "url",
      description: "Optional. Leave empty if no contact route is confirmed; the site will show a 'not configured' state.",
      validation: (rule) =>
        rule.uri({ scheme: ["https", "mailto"], allowRelative: false }).error("Use an https or mailto link."),
    }),
  ],
  orderings: [
    {
      title: "Publication date, newest first",
      name: "publishedAtDesc",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "publishedAt", pinned: "pinned" },
    prepare({ title, subtitle, pinned }) {
      return {
        title: `${pinned ? "📌 " : ""}${title || "Untitled announcement"}`,
        subtitle: subtitle ? new Date(subtitle).toLocaleDateString("en-NZ", { timeZone: "Pacific/Auckland" }) : "No date set",
      };
    },
  },
});
