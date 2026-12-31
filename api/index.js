import { createApp } from '../backend/server.js';
import { ENV, assertRequiredEnv } from '../backend/config/env.js';
import { connectDB, isDbConnected } from '../backend/config/db.js';

// Vercel reuses warm instances; never start an HTTP listener or a disposable database.
const app = createApp();
let connecting;
async function ready() {
  assertRequiredEnv();
  if (!ENV.mongoUri || ENV.useInMemoryDb || ENV.jwtSecret.length < 32) throw new Error('Missing cloud configuration');
  if (isDbConnected()) return;
  if (!connecting) connecting = connectDB().finally(() => { connecting = undefined; });
  await connecting;
}
// The rewrite handles nested API paths. Some hosts preserve the original URL;
// others expose the function URL and the captured path as a query parameter.
export function normalizeApiUrl(rawUrl) {
  const url = new URL(rawUrl,'http://localhost');
  const route = url.searchParams.get('__sp_route');
  url.searchParams.delete('__sp_route');
  if (url.pathname === '/api/index' && route && /^(?:[a-zA-Z0-9_.~%-]+\/)*[a-zA-Z0-9_.~%-]+$/.test(route)) {
    url.pathname = '/api/' + route;
  }
  return url.pathname + url.search;
}
export default async function handler(req, res) {
  req.url = normalizeApiUrl(req.url);
  res.setHeader('Cache-Control', 'no-store');
  try { await ready(); } catch {
    res.statusCode = 503;
    res.setHeader('Content-Type','application/json; charset=utf-8');
    return res.end(JSON.stringify({success:false,error:'The SkillProof API is temporarily unavailable. Database or server configuration is pending.',retryable:true}));
  }
  return app(req,res);
}
