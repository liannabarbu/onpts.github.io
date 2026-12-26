import { TOOLS } from '../../_lib/tools.js';

// A direct link to a tool file opens that tool's form instead.
export function onRequest({ request, params }) {
  const file = [].concat(params.path || []).join('/');
  const id = Object.keys(TOOLS).find((key) => TOOLS[key].file === file);
  return Response.redirect(new URL(id ? '/tools?get=' + id : '/tools', request.url), 302);
}
