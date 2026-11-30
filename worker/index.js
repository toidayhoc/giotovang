import { DurableObject } from 'cloudflare:workers';
import { EmailMessage } from 'cloudflare:email';
import { createMailer } from './notify.js';
import { handleUpload } from './photos.js';
import { arm, onAlarm } from './reminder.js';
import { handleReview } from './review.js';
import { handleSubmission } from './submission.js';
import { handleTakedown } from './takedown.js';

// Một đối tượng duy nhất giữ hẹn giờ nhắc việc.
export class Reminder extends DurableObject {
  async arm() {
    await arm(this.ctx.storage);
  }

  async alarm() {
    await onAlarm(this.ctx.storage, this.env, createMailer(this.env, EmailMessage));
  }
}

export default {
  // Chỉ /api/* và /duyet/* chạy qua mã này (xem run_worker_first trong wrangler.jsonc); còn lại là tệp tĩnh.
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    const options = {
      mail: createMailer(env, EmailMessage),
      schedule: async () => env.REMINDER.get(env.REMINDER.idFromName('daily')).arm(),
      waitUntil: (task) => ctx.waitUntil(task),
    };
    if (pathname === '/api/noi-tho') return handleSubmission(request, env, options);
    if (pathname === '/api/anh') return handleUpload(request, env, options);
    if (pathname === '/api/go-anh') return handleTakedown(request, env, options);
    if (pathname.startsWith('/duyet/')) return handleReview(request, env);
    if (pathname.startsWith('/api/')) return new Response('Not Found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
