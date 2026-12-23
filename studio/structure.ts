import type {StructureResolver} from 'sanity/structure'
import {
  ComposeIcon,
  DocumentIcon,
  EarthGlobeIcon,
  EditIcon,
  HomeIcon,
  InfoOutlineIcon,
  MenuIcon,
  PaintIcon,
  SearchIcon,
  TiersIcon,
} from '@sanity/icons'

export const singletonTypes = new Set([
  'siteSettings',
  'homePage',
  'aboutPage',
  'contactPage',
  'appearanceSettings',
  'seoSettings',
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
    .title('Website Manager')
    .items([
      S.listItem().title('Website Pages').id('pages').icon(DocumentIcon).child(
        S.list().title('Website Pages').items([
          singleton(S, 'Homepage', 'homePage', 'homePage').icon(HomeIcon),
          singleton(S, 'About Page', 'aboutPage', 'aboutPage').icon(InfoOutlineIcon),
          singleton(S, 'Contact Page', 'contactPage', 'contactPage').icon(EditIcon),
          S.documentTypeListItem('legalPage').title('Privacy & Terms').icon(DocumentIcon),
        ]),
      ),
      S.listItem().title('Publishing').id('publishing').icon(ComposeIcon).child(
        S.list().title('Publishing').items([
          S.documentTypeListItem('caseStudy').title('Case Studies').icon(TiersIcon),
          S.documentTypeListItem('blogPost').title('Blog Posts').icon(ComposeIcon),
        ]),
      ),
      S.divider(),
      S.listItem().title('Design & Branding').id('design').icon(PaintIcon).child(
        S.list().title('Design & Branding').items([
          singleton(S, 'Appearance & Theme', 'appearanceSettings', 'appearanceSettings').icon(PaintIcon),
          singleton(S, 'Header, Footer & Contact', 'siteSettings', 'siteSettings').icon(MenuIcon),
        ]),
      ),
      S.listItem().title('SEO & Tracking').id('seo').icon(SearchIcon).child(
        S.list().title('SEO & Tracking').items([
          singleton(S, 'Global SEO & Analytics', 'seoSettings', 'seoSettings').icon(SearchIcon),
          S.documentTypeListItem('redirectRule').title('URL Redirects').icon(EarthGlobeIcon),
        ]),
      ),
    ])

