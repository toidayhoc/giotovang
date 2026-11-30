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
      S.listItem()
        .title('Chờ duyệt: người đọc gửi')
        .id('pendingTemples')
        .child(
          S.documentTypeList('temple')
            .title('Chờ duyệt')
            .filter('_type == "temple" && fromReader == true && sourcesChecked != true')
            .apiVersion(SANITY.apiVersion),
        ),
      S.listItem().title('Liên hệ người gửi (riêng tư)').id('submissions').child(S.documentTypeList('submission').title('Liên hệ người gửi')),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => !['homeSettings', 'submission'].includes(item.getId())),
    ]);

export default defineConfig({
  name: 'default',
  title: SITE_NAME,
  projectId: SANITY.projectId,
  dataset: SANITY.dataset,
  plugins: [structureTool({ structure }), visionTool()],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => !['homeSettings', 'submission'].includes(schemaType)),
  },
  document: {
    actions: (prev, { schemaType }) => {
      if (schemaType === 'homeSettings') return prev.filter(({ action }) => !['duplicate', 'delete', 'unpublish'].includes(action));
      // Liên hệ người gửi chỉ để xem và xoá.
      if (schemaType === 'submission') return prev.filter(({ action }) => action === 'delete');
      return prev;
    },
  },
});
