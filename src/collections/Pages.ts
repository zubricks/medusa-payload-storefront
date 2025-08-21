import type { CollectionConfig } from "payload"
import { lexicalEditor } from "@payloadcms/richtext-lexical"

export const Pages: CollectionConfig = {
  slug: "pages",
  admin: { useAsTitle: "title", defaultColumns: ["title", "slug", "status", "updatedAt"] },
  versions: { drafts: true },
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      admin: { description: "URL path, e.g. 'about' or 'company/careers'" },
      hooks: {
        beforeValidate: [
          ({ value, data }) => value || (data?.title || "").toLowerCase().replace(/\s+/g, "-")
        ]
      }
    },
    {
      name: "content",
      type: "richText",
      editor: lexicalEditor(), // Lexical rich text editor
      required: true
    },
    {
      name: "hero",
      type: "upload",
      relationTo: "media" // assuming you added the Media collection from the guide
    },
    {
      name: "seo",
      type: "group",
      fields: [
        { name: "description", type: "text" },
        { name: "noindex", type: "checkbox", defaultValue: false }
      ]
    },
    {
      name: "status",
      type: "select",
      defaultValue: "published",
      options: ["draft", "published"]
    },
    { name: "publishAt", type: "date" }
  ],
  access: {
    read: () => true // public read access for storefront
  }
}
