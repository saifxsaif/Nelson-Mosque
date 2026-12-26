import { defineField, defineType } from "sanity";

/**
 * Site-wide settings. A singleton document.
 *
 * Contact and location fields stay empty until the masjid confirms them.
 * The website renders a Placeholder label for every empty value (Requirement 8.2).
 */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({
      name: "brandName",
      title: "Brand name",
      type: "string",
      initialValue: "Nelson Masjid",
      validation: (rule) => rule.required().max(60),
    }),
    defineField({
      name: "formalName",
      title: "Formal descriptor",
      type: "string",
      initialValue: "Nelson Islamic Community",
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: "address",
      title: "Confirmed address",
      type: "text",
      rows: 2,
      description: "Enter only after the masjid has confirmed the address.",
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "phone",
      title: "Confirmed phone",
      type: "string",
      description: "Enter only after the masjid has confirmed the number.",
      validation: (rule) => rule.max(30),
    }),
    defineField({
      name: "email",
      title: "Confirmed email",
      type: "string",
      description: "Enter only after the masjid has confirmed the address.",
      validation: (rule) =>
        rule.email().error("Enter a valid email address, or leave this empty."),
    }),
    defineField({
      name: "directionsUrl",
      title: "Approved directions link",
      type: "url",
      description: "Only when the destination is approved by the masjid.",
      validation: (rule) => rule.uri({ scheme: ["https"] }).error("Use an https link."),
    }),
  ],
  preview: {
    prepare() {
      return { title: "Site settings" };
    },
  },
});
