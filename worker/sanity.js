import { SANITY } from '../shared/config.js';

export const sanity = async (env, fetcher, path, init = {}) => {
  if (!env.SANITY_SUBMIT_TOKEN) throw new Error('chưa có khoá Sanity');
  const response = await fetcher(`https://${SANITY.projectId}.api.sanity.io/v${SANITY.apiVersion}/data/${path}`, {
    ...init,
    signal: AbortSignal.timeout(10_000),
    headers: { Authorization: `Bearer ${env.SANITY_SUBMIT_TOKEN}`, 'Content-Type': 'application/json' },
  });
  if (!response.ok) throw new Error(`Sanity ${response.status}`);
  return response.json();
};

export const querySanity = async (env, fetcher, query) =>
  (await sanity(env, fetcher, `query/${SANITY.dataset}?perspective=raw&query=${encodeURIComponent(query)}`)).result;
