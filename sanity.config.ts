'use client'
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./src/sanity/schemas";
import { sanityDataset, sanityProjectId } from "./src/sanity/env";

/**
 * Sanity Studio configuration, embedded at /admin.
 * Access control uses Sanity's native project roles. Grant editors and
 * reviewers their roles in the Sanity dashboard, not in this code.
 */
export default defineConfig({
  name: "nelson-masjid",
  title: "Nelson Masjid Studio",
  projectId: sanityProjectId,
  dataset: sanityDataset,
  basePath: "/admin",
  plugins: [structureTool(), visionTool()],
  schema: {
    types: schemaTypes,
  },
});
