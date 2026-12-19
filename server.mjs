import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';

const app = new Hono();

const UPSTREAM_PROXIES = [
  { prefix: '/proxy/pincode', target: 'https://api.postalpincode.in' },
  { prefix: '/proxy/ifsc', target: 'https://ifsc.razorpay.com' },
  { prefix: '/proxy/mfapi', target: 'https://api.mfapi.in' },
  { prefix: '/proxy/isro', target: 'https://isro.vercel.app' },
  { prefix: '/proxy/fx', target: 'https://api.frankfurter.dev' },
];

app.get('/health', (c) => c.json({ ok: true, service: 'bharatpulse', uptime: process.uptime() }));

for (const { prefix, target } of UPSTREAM_PROXIES) {
  app.all(`${prefix}/*`, async (c) => {
    const url = new URL(c.req.url);
    const upstreamPath = url.pathname.slice(prefix.length) || '/';
    const upstreamUrl = `${target}${upstreamPath}${url.search}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const upstreamRes = await fetch(upstreamUrl, {
        method: c.req.method,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'BharatPulse/1.0',
        },
        signal: controller.signal,
      });

      const body = await upstreamRes.arrayBuffer();
      const contentType = upstreamRes.headers.get('content-type') || 'application/json';
      return new Response(body, {
        status: upstreamRes.status,
        headers: {
          'content-type': contentType,
          'cache-control': upstreamRes.ok ? 'public, max-age=120' : 'no-store',
        },
      });
    } catch {
      return c.json({ error: 'Upstream API request failed or timed out.' }, 502);
    } finally {
      clearTimeout(timer);
    }
  });
}

// Serve built static assets from dist/
app.use('/*', serveStatic({ root: './dist' }));

// SPA fallback
app.get('*', serveStatic({ path: './dist/index.html' }));

const port = Number(process.env.PORT) || 3000;
const hostname = '0.0.0.0';

console.log(`BharatPulse production server running on http://0.0.0.0:${port}`);
serve({ fetch: app.fetch, port, hostname });
