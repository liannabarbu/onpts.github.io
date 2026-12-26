import { TOOLS, CREATE_TABLE } from '../_lib/tools.js';

const fail = (status, message) => Response.json({ error: message }, { status });
const clean = (value, max) => String(value || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);

// Records who asked for a tool, then sends the file.
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return fail(403, 'Please use the form on our website.');

  let form;
  try {
    form = await request.formData();
  } catch {
    return fail(400, 'Please fill in the form and try again.');
  }

  // Hidden field that people never see; only bots fill it in.
  if (form.get('leave_blank')) return fail(400, 'Please fill in the form and try again.');

  const id = String(form.get('tool') || '');
  const tool = Object.hasOwn(TOOLS, id) ? TOOLS[id] : null;
  if (!tool) return fail(400, 'We could not find that tool.');

  const email = clean(form.get('email'), 255);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(400, 'Please enter a valid email address.');

  const file = await env.ASSETS.fetch(new URL('/assets/tools/' + tool.file, request.url));
  if (!file.ok) return fail(500, 'That file is not available right now.');

  // A database problem is logged but never stops the visitor from getting the tool.
  try {
    await env.DB.batch([
      env.DB.prepare(CREATE_TABLE),
      env.DB.prepare('INSERT INTO downloads (created_at, email, name, organization, tool, updates_ok) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(new Date().toISOString(), email, clean(form.get('name'), 120), clean(form.get('organization'), 160), tool.name, form.get('updates') ? 1 : 0),
    ]);
  } catch (err) {
    console.error('Download was not recorded:', err);
  }

  return new Response(file.body, {
    headers: {
      'Content-Type': file.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${tool.file}"`,
      'Cache-Control': 'no-store',
    },
  });
}
