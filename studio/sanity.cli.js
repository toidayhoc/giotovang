import { defineCliConfig } from 'sanity/cli';
import { SANITY } from '../shared/config.js';

export default defineCliConfig({
  api: { projectId: SANITY.projectId, dataset: SANITY.dataset },
  studioHost: 'giotovang',
  deployment: { appId: 'ynzqqu56ly9r2e8iskbpewmx' },
});
