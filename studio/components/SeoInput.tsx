import {Box, Card, Flex, Stack, Text} from '@sanity/ui'
import type {ObjectInputProps} from 'sanity'

type SeoValue = {
  metaTitle?: string
  metaDescription?: string
  canonicalUrl?: string
  openGraphTitle?: string
  openGraphDescription?: string
  focusKeyword?: string
}

const limitTone = (length: number, recommended: number, maximum: number) =>
  length > maximum ? 'critical' : length > recommended ? 'caution' : 'positive'

export function SeoInput(props: ObjectInputProps) {
  const value = (props.value || {}) as SeoValue
  const title = value.metaTitle || 'Your page title will appear here'
  const description = value.metaDescription || 'Add a clear meta description to preview how this page may appear in Google.'
  const url = value.canonicalUrl || 'https://www.subhajyoti.com/page-url'

  return (
    <Stack space={4}>
      {props.renderDefault(props)}

      <Card padding={4} radius={3} border tone="primary">
        <Stack space={3}>
          <Flex justify="space-between" align="center">
            <Text size={1} weight="semibold">Google search preview</Text>
            <Text size={1} muted>Preview only</Text>
          </Flex>
          <Box>
            <Text size={1} style={{color: '#188038'}}>{url}</Text>
          </Box>
          <Text size={3} style={{color: '#1a0dab', lineHeight: 1.25}}>{title}</Text>
          <Text size={1} style={{lineHeight: 1.5}}>{description}</Text>
          <Flex gap={3} wrap="wrap">
            <Card padding={2} radius={2} tone={limitTone(title.length, 55, 60)}>
              <Text size={1}>Title: {title.length}/60</Text>
            </Card>
            <Card padding={2} radius={2} tone={limitTone(description.length, 150, 160)}>
              <Text size={1}>Description: {description.length}/160</Text>
            </Card>
            {value.focusKeyword && (
              <Card padding={2} radius={2} tone="positive">
                <Text size={1}>Focus keyword: {value.focusKeyword}</Text>
              </Card>
            )}
          </Flex>
        </Stack>
      </Card>

      <Card padding={4} radius={3} border>
        <Stack space={3}>
          <Text size={1} weight="semibold">Social sharing preview</Text>
          <Text size={2} weight="semibold">{value.openGraphTitle || title}</Text>
          <Text size={1} muted>{value.openGraphDescription || description}</Text>
        </Stack>
      </Card>
    </Stack>
  )
}

