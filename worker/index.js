import { EmailMessage } from 'cloudflare:email';
import { createMailer } from './notify.js';
import { remind } from './reminder.js';
import { handleSubmission } from './submission.js';

export default {
  // Chỉ /api/* chạy qua mã này (xem run_worker_first trong wrangler.jsonc); còn lại là tệp tĩnh.
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/noi-tho')
      return handleSubmission(request, env, { mail: createMailer(env, EmailMessage), waitUntil: (task) => ctx.waitUntil(task) });
    if (pathname.startsWith('/api/')) return new Response('Not Found', { status: 404 });
    return env.ASSETS.fetch(request);
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil(remind(env, createMailer(env, EmailMessage)));
  },
};
