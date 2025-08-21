import { Block } from 'payload'

export const Content: Block = {
  slug: 'content',
  fields: [
    {
      name: 'body',
      type: 'richText',
      required: true,
      localized: true,
    },
  ],
}
