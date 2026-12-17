import { db, dbUrl, MISSING } from './_db.js';

// GET /api/responses            -> JSON array of all responses
// GET /api/responses?format=csv -> flat CSV (one column per variable)
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });
  if (!dbUrl()) return res.status(503).json({ error: MISSING });

  const sql = db();
  // Only completed surveys by default; ?all=1 includes in-progress and terminated sessions.
  const all = req.query.all === '1';
  const rows = all
    ? await sql`SELECT id, submitted_at, updated_at, status, build, tester, path, responses FROM survey_responses ORDER BY id`
    : await sql`SELECT id, submitted_at, updated_at, status, build, tester, path, responses FROM survey_responses WHERE status = 'complete' ORDER BY id`;

  if (req.query.format !== 'csv') {
    res.setHeader('Content-Type', 'application/json');
    return res.status(200).send(JSON.stringify(rows, null, 2));
  }

  const flat = rows.map(r => {
    const o = { id: r.id, submitted_at: r.submitted_at, status: r.status, tester: r.tester, path: r.path, build: r.build };
    for (const [k, v] of Object.entries(r.responses || {})) {
      if (k.startsWith('_')) continue;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        if ('text' in v || 'ns' in v) o[k] = v.ns ? 'PNA' : v.text;
        else continue; // grid wrapper objects: their rows are already flat keys
      } else o[k] = Array.isArray(v) ? v.join(';') : v;
    }
    return o;
  });
  const cols = [...new Set(flat.flatMap(o => Object.keys(o)))];
  const q = s => { s = s == null ? '' : String(s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const csv = [cols.join(','), ...flat.map(o => cols.map(c => q(o[c])).join(','))].join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="survey_responses.csv"');
  return res.status(200).send(csv);
}
