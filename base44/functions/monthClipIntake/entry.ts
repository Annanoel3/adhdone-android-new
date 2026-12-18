// TEMPORARY, Dec 18 2026. Takes the 12 month-celebration videos (the month GIFs
// re-made as small silent videos; Anna, Dec 18 2026: "And yes to looping I
// guess"), one per call, and stores each in this app's file storage, so the
// goal page can show a 2 to 3 MB video where it showed a 26 to 42 MB GIF.
//
// It takes ONLY those 12 exact files: a body whose sha256 is not in the list
// below is refused, so it can't be used to store anything else here. It reads
// nothing, changes no records and needs no sign-in. It is removed as soon as
// the 12 files are in.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

const WANTED: Record<string, string> = {
  'd9e8796e4c1ad45f3c7833871200f4c3f952acdd9c961bf18b8b9d148110d667': 'goal-month-01.mp4',
  'b81bd341c20cd10ea12caead644226de3dcbecbb5b252ad95e63e11ffb27ab3d': 'goal-month-02.mp4',
  '3c96fadbd898434d7e4bfead1f2d0ac8e4ce3971b0b1bf836a6f5298a02903ef': 'goal-month-03.mp4',
  'cf537ce1c882f57144bbe469d5fa3a5874c808f1effbf6434aad74e9d316a97f': 'goal-month-04.mp4',
  '421015bfa2c23d182f497dd16b9e015e35aba35e674ccd4ac2f7c98e230bdbb1': 'goal-month-05.mp4',
  '0d2cc8af60b60f1f414fc99a1ded371a67fb35e1908dd513de5202ed19edae33': 'goal-month-06.mp4',
  '91e7d40ea6b528d4bcd631122f3b62b68bcf38afa557d575012903a4f2235baf': 'goal-month-07.mp4',
  '5d4afef0dc7da1d77f69503307d0fc651b06dd36fba7e630ddba6f54efc37c96': 'goal-month-08.mp4',
  '43af15bbfa2c8a761ea3e9c6a513745ec43cff886c63613accb98b3aa287c4ef': 'goal-month-09.mp4',
  'eb30a774c47eaeb0adf21d5121eb8453a2900c8151f61aea2e8879a8c7a20ba2': 'goal-month-10.mp4',
  'ce79d73c877610ac84b537a7eda2a52998a8c780daee94eee59c6cfe07c72a27': 'goal-month-11.mp4',
  '8911470b9df2502d629ccb2c1371060dcf77603943dbc22ca836996d10d2f845': 'goal-month-12.mp4',
};

Deno.serve(async (req) => {
  if (req.method !== 'POST') return Response.json({ error: 'POST only' }, { status: 405 });
  try {
    const bytes = new Uint8Array(await req.arrayBuffer());
    if (bytes.byteLength < 1000 || bytes.byteLength > 4_000_000) {
      return Response.json({ error: 'size', bytes: bytes.byteLength }, { status: 413 });
    }
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const hex = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
    const name = WANTED[hex];
    if (!name) return Response.json({ error: 'not one of the 12 files', bytes: bytes.byteLength }, { status: 403 });
    const base44 = createClientFromRequest(req);
    const file = new File([bytes], name, { type: 'video/mp4' });
    const up = await base44.asServiceRole.integrations.Core.UploadFile({ file });
    return Response.json({ ok: !!up?.file_url, name, bytes: bytes.byteLength, file_url: up?.file_url || null });
  } catch (err) {
    return Response.json({ error: String((err as Error)?.message || err) }, { status: 500 });
  }
});
