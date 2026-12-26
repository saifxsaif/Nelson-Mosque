import { defineField, defineType } from "sanity";

/**
 * About page content. A singleton document with one field per section, in the
 * order required by Requirement 4.1: introduction, mission, values, facilities,
 * services, welcoming message, visit CTA.
 */
export const aboutPage = defineType({
  name: "aboutPage",
  title: "About page",
  type: "document",
  fields: [
    defineField({
      name: "introduction",
      title: "1. Introduction",
      type: "array",
      of: [{ type: "block" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "mission",
      title: "2. Mission",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "values",
      title: "3. Values",
      type: "array",
      of: [
        {
          type: "object",
          name: "valueItem",
          fields: [
            defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", type: "text", rows: 2, validation: (rule) => rule.required() }),
          ],
          preview: { select: { title: "heading" } },
        },
      ],
    }),
    defineField({
      name: "facilities",
      title: "4. Facilities",
      type: "array",
      of: [
        {
          type: "object",
          name: "facilityItem",
          fields: [
            defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", type: "text", rows: 2 }),
          ],
          preview: { select: { title: "heading" } },
        },
      ],
    }),
    defineField({
      name: "services",
      title: "5. Services",
      type: "array",
      of: [
        {
          type: "object",
          name: "serviceItem",
          fields: [
            defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "text", type: "text", rows: 2 }),
          ],
          preview: { select: { title: "heading" } },
        },
      ],
    }),
    defineField({
      name: "welcome",
      title: "6. Welcoming message",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "visitCta",
      title: "7. Visit call to action",
      type: "string",
      description: "Button label, for example 'Plan Your Visit'.",
      validation: (rule) => rule.max(60),
    }),
  ],
  preview: {
    prepare() {
      return { title: "About page" };
    },
  },
});
