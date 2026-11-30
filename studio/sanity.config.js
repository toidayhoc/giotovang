import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { SANITY, SITE_NAME } from '../shared/config.js';
import { schemaTypes } from './schemaTypes';

export default defineConfig({
  name: 'default',
  title: SITE_NAME,
  projectId: SANITY.projectId,
  dataset: SANITY.dataset,
  plugins: [structureTool(), visionTool()],
  schema: { types: schemaTypes },
});
