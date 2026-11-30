import { handleSubmission } from './submission.js';

export default {
  // Chỉ /api/* chạy qua mã này (xem run_worker_first trong wrangler.jsonc); còn lại là tệp tĩnh.
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/noi-tho') return handleSubmission(request, env);
    if (pathname.startsWith('/api/')) return new Response('Not Found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
