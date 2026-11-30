import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { SANITY, SITE_NAME } from '../shared/config.js';
import { schemaTypes } from './schemaTypes';

// "Trang chủ" chỉ có một tài liệu nên có mục cố định riêng.
const structure = (S) =>
  S.list()
    .title('Nội dung')
    .items([
      S.listItem().title('Trang chủ').id('homeSettings').child(S.document().schemaType('homeSettings').documentId('homeSettings')),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => item.getId() !== 'homeSettings'),
    ]);

export default defineConfig({
  name: 'default',
  title: SITE_NAME,
  projectId: SANITY.projectId,
  dataset: SANITY.dataset,
  plugins: [structureTool({ structure }), visionTool()],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => schemaType !== 'homeSettings'),
  },
  document: {
    actions: (prev, { schemaType }) =>
      schemaType === 'homeSettings' ? prev.filter(({ action }) => !['duplicate', 'delete', 'unpublish'].includes(action)) : prev,
  },
});
