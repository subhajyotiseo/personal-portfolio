import {useEffect, useState} from 'react'
import {Box, Button, Card, Flex, Grid, Heading, Stack, Text} from '@sanity/ui'
import {useClient} from 'sanity'

type DashboardStats = {
  caseStudies: number
  blogPosts: number
  legalPages: number
  missingSeo: number
}

const quickLinks = [
  {title: 'Edit Homepage', description: 'Hero, skills, tools, proof, FAQs and featured work', href: '/structure/pages;homePage;homePage'},
  {title: 'Edit About Page', description: 'Career, education, skills and personal FAQ', href: '/structure/pages;aboutPage;aboutPage'},
  {title: 'Manage Case Studies', description: 'Create, edit and feature measurable SEO work', href: '/structure/publishing;caseStudy'},
  {title: 'Manage Blog Posts', description: 'Create SEO-friendly articles and FAQs', href: '/structure/publishing;blogPost'},
  {title: 'Design & Branding', description: 'Colors, fonts, spacing, cards and buttons', href: '/structure/design;appearanceSettings;appearanceSettings'},
  {title: 'SEO & Analytics', description: 'Metadata, schema, tracking and verification', href: '/structure/seo;seoSettings;seoSettings'},
]

export function WebsiteDashboard() {
  const client = useClient({apiVersion: '2026-09-19'})
  const [stats, setStats] = useState<DashboardStats>({caseStudies: 0, blogPosts: 0, legalPages: 0, missingSeo: 0})

  useEffect(() => {
    client
      .fetch<DashboardStats>(`{
        "caseStudies": count(*[_type == "caseStudy" && !(_id in path("drafts.**"))]),
        "blogPosts": count(*[_type == "blogPost" && !(_id in path("drafts.**"))]),
        "legalPages": count(*[_type == "legalPage" && !(_id in path("drafts.**"))]),
        "missingSeo": count(*[_type in ["caseStudy", "blogPost", "legalPage"] && !defined(seo.metaTitle)])
      }`)
      .then(setStats)
      .catch(() => undefined)
  }, [client])

  return (
    <Box padding={[3, 4, 5]} style={{maxWidth: 1280, margin: '0 auto'}}>
      <Stack space={5}>
        <Card padding={[4, 5]} radius={4} tone="primary">
          <Stack space={3}>
            <Text size={1} weight="semibold">SUBHAJYOTI KARMAKAR WEBSITE CMS</Text>
            <Heading size={4}>Welcome to your website dashboard</Heading>
            <Text size={2}>Manage website content, publishing, design, SEO and analytics from one place.</Text>
            <Flex gap={3} wrap="wrap">
              <Button as="a" href="https://www.subhajyoti.com/" target="_blank" text="View live website" tone="primary" />
              <Button as="a" href="/structure/pages;homePage;homePage" text="Edit homepage" mode="ghost" />
            </Flex>
          </Stack>
        </Card>

        <Grid columns={[1, 2, 4]} gap={3}>
          <Card padding={4} radius={3} border><Stack space={2}><Heading size={3}>{stats.caseStudies}</Heading><Text muted>Published case studies</Text></Stack></Card>
          <Card padding={4} radius={3} border><Stack space={2}><Heading size={3}>{stats.blogPosts}</Heading><Text muted>Published blog posts</Text></Stack></Card>
          <Card padding={4} radius={3} border><Stack space={2}><Heading size={3}>{stats.legalPages}</Heading><Text muted>Legal pages</Text></Stack></Card>
          <Card padding={4} radius={3} border tone={stats.missingSeo ? 'caution' : 'positive'}><Stack space={2}><Heading size={3}>{stats.missingSeo}</Heading><Text>Pages missing SEO titles</Text></Stack></Card>
        </Grid>

        <Stack space={3}>
          <Heading size={2}>Quick actions</Heading>
          <Grid columns={[1, 2, 3]} gap={3}>
            {quickLinks.map((item) => (
              <Card as="a" href={item.href} key={item.title} padding={4} radius={3} border style={{textDecoration: 'none'}}>
                <Stack space={2}>
                  <Text size={2} weight="semibold">{item.title}</Text>
                  <Text size={1} muted>{item.description}</Text>
                </Stack>
              </Card>
            ))}
          </Grid>
        </Stack>

        <Card padding={4} radius={3} tone="caution">
          <Stack space={2}>
            <Text weight="semibold">Publishing reminder</Text>
            <Text size={1}>CMS changes will update the live website only after the frontend connection and automatic Vercel rebuild workflow are completed.</Text>
          </Stack>
        </Card>
      </Stack>
    </Box>
  )
}

