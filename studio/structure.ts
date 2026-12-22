import type {StructureResolver} from 'sanity/structure'

export const singletonTypes = new Set([
  'siteSettings',
  'homePage',
  'aboutPage',
  'contactPage',
])

const singleton = (
  S: Parameters<StructureResolver>[0],
  title: string,
  schemaType: string,
  documentId: string,
) =>
  S.listItem()
    .title(title)
    .id(schemaType)
    .child(S.document().schemaType(schemaType).documentId(documentId).title(title))

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Website Content')
    .items([
      singleton(S, 'Site Settings, Header & Footer', 'siteSettings', 'siteSettings'),
      singleton(S, 'Homepage', 'homePage', 'homePage'),
      singleton(S, 'About Page', 'aboutPage', 'aboutPage'),
      singleton(S, 'Contact Page', 'contactPage', 'contactPage'),
      S.divider(),
      S.documentTypeListItem('caseStudy').title('Case Studies'),
      S.documentTypeListItem('blogPost').title('Blog Posts'),
      S.documentTypeListItem('legalPage').title('Legal Pages'),
    ])

