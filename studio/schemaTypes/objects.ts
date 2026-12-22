import {defineArrayMember, defineField, defineType} from 'sanity'

export const seo = defineType({
  name: 'seo',
  title: 'SEO Settings',
  type: 'object',
  fields: [
    defineField({name: 'metaTitle', title: 'Meta title', type: 'string', validation: (r) => r.max(60)}),
    defineField({name: 'metaDescription', title: 'Meta description', type: 'text', rows: 3, validation: (r) => r.max(160)}),
    defineField({name: 'canonicalUrl', title: 'Canonical URL', type: 'url'}),
    defineField({name: 'openGraphImage', title: 'Social sharing image', type: 'image', options: {hotspot: true}}),
    defineField({name: 'noIndex', title: 'Hide from search engines', type: 'boolean', initialValue: false}),
  ],
})

export const navLink = defineType({
  name: 'navLink',
  title: 'Navigation Link',
  type: 'object',
  fields: [
    defineField({name: 'label', title: 'Label', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'href', title: 'URL or anchor', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'newTab', title: 'Open in a new tab', type: 'boolean', initialValue: false}),
  ],
  preview: {select: {title: 'label', subtitle: 'href'}},
})

export const socialLink = defineType({
  name: 'socialLink',
  title: 'Social Profile',
  type: 'object',
  fields: [
    defineField({name: 'platform', title: 'Platform', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'url', title: 'Profile URL', type: 'url', validation: (r) => r.required()}),
    defineField({name: 'shortLabel', title: 'Short label', type: 'string', description: 'Example: in, f, X or ig'}),
  ],
  preview: {select: {title: 'platform', subtitle: 'url'}},
})

export const cta = defineType({
  name: 'cta',
  title: 'Call to Action',
  type: 'object',
  fields: [
    defineField({name: 'label', title: 'Button label', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'href', title: 'Destination', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'style', title: 'Style', type: 'string', options: {list: ['primary', 'secondary', 'light', 'text']}, initialValue: 'primary'}),
  ],
  preview: {select: {title: 'label', subtitle: 'href'}},
})

export const metric = defineType({
  name: 'metric',
  title: 'Metric',
  type: 'object',
  fields: [
    defineField({name: 'value', title: 'Value', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'label', title: 'Label', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'note', title: 'Supporting note', type: 'string'}),
  ],
  preview: {select: {title: 'value', subtitle: 'label'}},
})

export const faqItem = defineType({
  name: 'faqItem',
  title: 'FAQ',
  type: 'object',
  fields: [
    defineField({name: 'question', title: 'Question', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'answer', title: 'Answer', type: 'text', rows: 4, validation: (r) => r.required()}),
  ],
  preview: {select: {title: 'question', subtitle: 'answer'}},
})

export const imageWithAlt = defineType({
  name: 'imageWithAlt',
  title: 'Image',
  type: 'image',
  options: {hotspot: true},
  fields: [
    defineField({name: 'alt', title: 'Alternative text', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'caption', title: 'Caption', type: 'string'}),
  ],
})

export const portableText = defineType({
  name: 'portableText',
  title: 'Rich Text',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Normal', value: 'normal'},
        {title: 'Heading 2', value: 'h2'},
        {title: 'Heading 3', value: 'h3'},
        {title: 'Quote', value: 'blockquote'},
      ],
      marks: {
        annotations: [
          defineArrayMember({
            name: 'link',
            title: 'Link',
            type: 'object',
            fields: [
              defineField({name: 'href', title: 'URL', type: 'url', validation: (r) => r.required()}),
              defineField({name: 'newTab', title: 'Open in new tab', type: 'boolean', initialValue: false}),
            ],
          }),
        ],
      },
    }),
    defineArrayMember({type: 'imageWithAlt'}),
  ],
})

export const contentCard = defineType({
  name: 'contentCard',
  title: 'Content Card',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', title: 'Small label', type: 'string'}),
    defineField({name: 'title', title: 'Title', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'description', title: 'Description', type: 'text', rows: 3}),
    defineField({name: 'items', title: 'Supporting points', type: 'array', of: [{type: 'string'}]}),
    defineField({name: 'link', title: 'Optional link', type: 'cta'}),
  ],
  preview: {select: {title: 'title', subtitle: 'eyebrow'}},
})

export const timelineItem = defineType({
  name: 'timelineItem',
  title: 'Career Timeline Item',
  type: 'object',
  fields: [
    defineField({name: 'period', title: 'Period', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'role', title: 'Role', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'organization', title: 'Organization', type: 'string'}),
    defineField({name: 'summary', title: 'Summary', type: 'text', rows: 3}),
  ],
  preview: {select: {title: 'role', subtitle: 'period'}},
})

export const processStep = defineType({
  name: 'processStep',
  title: 'Process Step',
  type: 'object',
  fields: [
    defineField({name: 'number', title: 'Number', type: 'string'}),
    defineField({name: 'title', title: 'Title', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'description', title: 'Description', type: 'text', rows: 3}),
  ],
  preview: {select: {title: 'title', subtitle: 'number'}},
})

export const certificateItem = defineType({
  name: 'certificateItem',
  title: 'Certificate',
  type: 'object',
  fields: [
    defineField({name: 'name', title: 'Certificate name', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'issuer', title: 'Issuer', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'logo', title: 'Issuer logo', type: 'image', options: {hotspot: true}}),
    defineField({name: 'credentialUrl', title: 'Credential URL', type: 'url'}),
  ],
  preview: {select: {title: 'name', subtitle: 'issuer', media: 'logo'}},
})

export const performanceItem = defineType({
  name: 'performanceItem',
  title: 'Performance Evidence',
  type: 'object',
  fields: [
    defineField({name: 'platform', title: 'Platform', type: 'string', options: {list: ['Google Search Console', 'Google Analytics 4', 'Google Business Profile', 'Moz', 'Other']}}),
    defineField({name: 'title', title: 'Title', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'summary', title: 'Summary', type: 'text', rows: 3}),
    defineField({name: 'image', title: 'Screenshot', type: 'imageWithAlt', validation: (r) => r.required()}),
    defineField({name: 'metrics', title: 'Metrics', type: 'array', of: [{type: 'metric'}]}),
  ],
  preview: {select: {title: 'title', subtitle: 'platform', media: 'image'}},
})

