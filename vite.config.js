import { defineConfig } from 'vite';

/**
 * Local dev proxy strictly restricted to Google Apps Script Web App URLs
 * (`https://script.google.com/macros/s/.../exec`).
 * Eliminates browser CORS issues on 302 redirects from script.google.com
 * -> script.googleusercontent.com while developing on localhost.
 */
function sheetsProxyPlugin() {
  const ALLOWED_PREFIX = 'https://script.google.com/macros/s/';

  const attach = (middlewares) => {
    middlewares.use('/__sheets_proxy', async (req, res) => {
      try {
        const rawBody = await new Promise((resolve, reject) => {
          let data = '';
          req.on('data', (chunk) => {
            data += chunk;
            if (data.length > 5 * 1024 * 1024) reject(new Error('Payload too large'));
          });
          req.on('end', () => resolve(data));
          req.on('error', reject);
        });

        const envelope = JSON.parse(rawBody || '{}');
        const targetUrl = String(envelope.url || '').trim();
        const method = envelope.method === 'POST' ? 'POST' : 'GET';

        if (!targetUrl.startsWith(ALLOWED_PREFIX)) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: 'Proxy only allows Google Apps Script Web App URLs.' }));
          return;
        }

        const fetchOpts = {
          method,
          redirect: 'follow'
        };
        if (method === 'POST') {
          fetchOpts.headers = { 'Content-Type': 'text/plain;charset=utf-8' };
          fetchOpts.body = typeof envelope.body === 'string'
            ? envelope.body
            : JSON.stringify(envelope.body || {});
        }

        const upstream = await fetch(targetUrl, fetchOpts);
        const text = await upstream.text();

        res.statusCode = upstream.status;
        res.setHeader('Content-Type', 'application/json');
        res.end(text);
      } catch (err) {
        res.statusCode = 502;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: false, error: `Proxy error: ${err.message || String(err)}` }));
      }
    });
  };

  return {
    name: 'form90-sheets-proxy',
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    }
  };
}

export default defineConfig({
  plugins: [sheetsProxyPlugin()],
  server: {
    port: 5173,
    open: false
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
