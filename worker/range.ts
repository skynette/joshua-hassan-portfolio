// Static assets ignore Range headers, and Safari and iOS won't play a <video> unless the server answers them with 206.
// The launch films under /work/*.mp4 are small (a few MB), so the asset is read whole and the requested bytes sliced out.
export const FILM_RE = /^\/work\/[\w-]+\.mp4$/;
export async function serveRange(request: Request, res: Response): Promise<Response> {
  if (res.status !== 200) return res; // 304s and errors pass through untouched
  const headers = new Headers(res.headers);
  headers.set('accept-ranges', 'bytes');
  const range = request.headers.get('range');
  if (!range || request.method !== 'GET') return new Response(res.body, { status: 200, headers });
  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  let start = NaN, end = NaN;
  if (m && m[1] !== '') { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1); }
  else if (m && m[2] !== '') { start = Math.max(0, size - Number(m[2])); end = size - 1; } // suffix: the last N bytes
  if (!(start >= 0 && start <= end && start < size)) {
    return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}`, 'accept-ranges': 'bytes' } });
  }
  headers.set('content-range', `bytes ${start}-${end}/${size}`);
  headers.set('content-length', String(end - start + 1));
  return new Response(buf.slice(start, end + 1), { status: 206, headers });
}
