import { CREATE_TABLE } from '../_lib/tools.js';

const hash = async (text) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

async function samePassword(given, expected) {
  const [a, b] = await Promise.all([hash(given), hash(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

// Quote every value, and stop Excel from running text that starts like a formula.
const cell = (value) => {
  const text = String(value ?? '');
  return '"' + (/^\s*[=+\-@]/.test(text) ? "'" + text : text).replace(/"/g, '""') + '"';
};

// Password-protected list of everyone who downloaded a tool, as a file that opens in Excel.
export async function onRequestGet({ request, env }) {
  if (!env.ADMIN_PASSWORD) return new Response('The list is not set up yet.', { status: 503 });

  let given = '';
  try {
    const [scheme, encoded] = (request.headers.get('Authorization') || '').split(' ');
    if (scheme.toLowerCase() === 'basic' && encoded) {
      const decoded = new TextDecoder().decode(Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)));
      given = decoded.slice(decoded.indexOf(':') + 1);
    }
  } catch {
    given = '';
  }
  if (!(await samePassword(given, env.ADMIN_PASSWORD))) {
    return new Response('Password required.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="OnPoint downloads", charset="UTF-8"', 'Cache-Control': 'no-store' },
    });
  }

  await env.DB.prepare(CREATE_TABLE).run();
  const { results } = await env.DB.prepare('SELECT * FROM downloads ORDER BY id DESC').all();
  const rows = [['Date (UTC)', 'Email', 'Name', 'Organization', 'Tool', 'OK to send updates']];
  for (const r of results) {
    rows.push([r.created_at.slice(0, 16).replace('T', ' '), r.email, r.name, r.organization, r.tool, r.updates_ok ? 'Yes' : 'No']);
  }
  return new Response('\ufeff' + rows.map((row) => row.map(cell).join(',')).join('\r\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="tool-downloads.csv"',
      'Cache-Control': 'no-store',
    },
  });
}
