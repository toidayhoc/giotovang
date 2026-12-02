import { toHTML, escapeHTML, uriLooksSafe } from '@portabletext/to-html';
import { createImageUrlBuilder } from '@sanity/image-url';
import { youtubeId } from '../../shared/youtube.js';
import { client } from './content';
import type { Post, SanityImage } from './types';

const builder = createImageUrlBuilder(client);

export const imageUrl = (image: SanityImage, width: number, height?: number) => {
  let url = builder.image(image).width(width).auto('format').quality(80);
  if (height) url = url.height(height).fit('crop');
  return url.url();
};

// Ảnh chia sẻ dùng JPG vì một số mạng xã hội không đọc được AVIF.
export const shareImageUrl = (image: SanityImage) =>
  builder.image(image).width(1200).height(630).fit('crop').format('jpg').url();

export interface Video {
  url: string;
  title: string;
  caption?: string;
  uploadDate?: string;
}

// Trình phát không đặt cookie theo dõi cho tới khi người xem bấm phát.
export const youtubeHtml = (video: Video) => {
  const id = youtubeId(video?.url);
  if (!id) return '';
  const title = escapeHTML(video.title ?? 'Video');
  return `<figure class="video"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0" title="${title}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><figcaption>${escapeHTML(video.caption ?? video.title ?? '')} <a href="https://youtu.be/${id}" rel="noopener">Xem trên YouTube</a></figcaption></figure>`;
};

export const renderBody = (body: Post['body'] = []) =>
  toHTML(body, {
    components: {
      marks: {
        link: ({ value, children }) => {
          const href: string = value?.href ?? '';
          return uriLooksSafe(href) ? `<a href="${escapeHTML(href)}">${children}</a>` : children;
        },
      },
      types: {
        youtube: ({ value }) => youtubeHtml(value),
        image: ({ value }) =>
          value?.asset
            ? `<figure><img src="${imageUrl(value, 800)}" alt="${escapeHTML(value.alt ?? '')}" loading="lazy" decoding="async" />${
                value.alt ? `<figcaption>${escapeHTML(value.alt)}</figcaption>` : ''
              }</figure>`
            : '',
      },
    },
  });
