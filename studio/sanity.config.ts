import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {structure, singletonTypes} from './structure'

export default defineConfig({
  name: 'default',
  title: 'Subhajyoti Karmakar Website',
  projectId: '1ci818o9',
  dataset: 'production',
  plugins: [
    structureTool({structure}),
    visionTool({defaultApiVersion: '2026-09-19'}),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) =>
      templates.filter(({schemaType}) => !singletonTypes.has(schemaType)),
  },
  document: {
    newDocumentOptions: (previous) =>
      previous.filter(({templateId}) => !singletonTypes.has(templateId)),
    actions: (previous, context) =>
      singletonTypes.has(context.schemaType)
        ? previous.filter(({action}) => action !== 'delete' && action !== 'duplicate')
        : previous,
  },
})

