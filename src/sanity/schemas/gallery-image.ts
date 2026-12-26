import { defineField, defineType } from "sanity";

/** Gallery photograph. Alternative text is mandatory and blocks publication when empty (Requirement 4.9). */
export const galleryImage = defineType({
  name: "galleryImage",
  title: "Gallery image",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: "image",
      title: "Photograph",
      type: "image",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
      fields: [
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "string",
          description: "Describe what the photograph shows for people who cannot see it.",
          validation: (rule) => rule.required().min(5).error("Alternative text is required before publishing."),
        }),
      ],
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "string",
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "credit",
      title: "Photo credit",
      type: "string",
      description: "Leave empty if no credit is required.",
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: "collection",
      title: "Collection",
      type: "string",
      options: {
        list: [
          { title: "Architecture", value: "architecture" },
          { title: "Ramadan and Eid", value: "ramadan-eid" },
          { title: "Education", value: "education" },
          { title: "Community", value: "community" },
        ],
        layout: "dropdown",
      },
    }),
    defineField({
      name: "order",
      title: "Display order",
      type: "number",
      description: "Lower numbers appear first within the gallery.",
      validation: (rule) => rule.integer().min(0),
    }),
  ],
  orderings: [
    { title: "Display order", name: "orderAsc", by: [{ field: "order", direction: "asc" }] },
  ],
  preview: {
    select: { title: "title", media: "image", collection: "collection" },
    prepare({ title, media, collection }) {
      return { title: title || "Untitled photograph", subtitle: collection, media };
    },
  },
});
