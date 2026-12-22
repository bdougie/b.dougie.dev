// Reports whether bdougie.live is on air. Its RSS feed only lists posts, so
// this reads the `onAir` class the homepage puts on <section id="live">.
export const isLive = (html) => {
  const tag = html.match(/<section\b[^>]*\bid="live"[^>]*>/)?.[0] ?? '';
  return /\bclass="[^"]*\bonAir\b/.test(tag);
};

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#x27': "'" };

export const streamTitle = (html) =>
  html
    .match(/<div class="caption"><h2>([^<]*)<\/h2>/)?.[1]
    .replace(/&(amp|lt|gt|quot|#x27);/g, (_, name) => entities[name]);

export default async () => {
  let live = false;
  let title;
  try {
    const response = await fetch('https://bdougie.live/', { signal: AbortSignal.timeout(5000) });
    if (response.ok) {
      const html = await response.text();
      live = isLive(html);
      if (live) title = streamTitle(html);
    }
  } catch {
    // Treat an unreachable site as offline.
  }
  return Response.json(
    { live, title },
    {
      headers: {
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'Netlify-CDN-Cache-Control': 'public, s-maxage=60',
      },
    }
  );
};

export const config = { path: '/api/live' };
