import http from 'http';
import handler from './web/api/send-invoice.js';

const PORT = 3001;

const server = http.createServer((req, res) => {
  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'online', service: 'PhantomLead Email Billing Daemon' }));
    return;
  }

  if (req.url === '/api/send-invoice') {
    let rawBody = '';
    req.on('data', chunk => {
      rawBody += chunk;
    });
    req.on('end', async () => {
      try {
        req.body = rawBody ? JSON.parse(rawBody) : {};
      } catch {
        req.body = {};
      }

      // Shim Vercel Serverless response helpers (.status, .json, .end) onto Node ServerResponse
      res.status = (code) => {
        res.statusCode = code;
        return res;
      };
      res.json = (obj) => {
        if (!res.getHeader('Content-Type')) {
          res.setHeader('Content-Type', 'application/json');
        }
        res.end(JSON.stringify(obj));
        return res;
      };

      await handler(req, res);
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Endpoint not found' }));
});

server.listen(PORT, () => {
  console.log(`[PhantomLead Daemon] Email Billing API online at http://localhost:${PORT} (synced with web/api/send-invoice.js)`);
});
