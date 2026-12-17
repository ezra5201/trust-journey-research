import { db, dbUrl, MISSING } from './_db.js';

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

// One row per survey session. The survey posts after every answer; the row is upserted by
// session_id and its status moves from in_progress to complete (or terminated).
export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  if (!dbUrl()) return res.status(503).json({ error: MISSING });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body !== 'object') return res.status(400).json({ error: 'Invalid JSON' });
  if (JSON.stringify(body).length > 200000) return res.status(413).json({ error: 'Payload too large' });

  const session = String(body._session || '').slice(0, 64) || null;
  const tester = String(body._tester || '').slice(0, 200) || null;
  const path = String(body._path || '').slice(0, 20) || null;
  const build = String(body._build || '').slice(0, 50) || null;
  const status = body._completed ? 'complete' : body._terminated ? 'terminated' : 'in_progress';
  const ua = String(req.headers['user-agent'] || '').slice(0, 300);
  const json = JSON.stringify(body);

  try {
    const sql = db();
    let rows;
    if (session) {
      rows = await sql`
        INSERT INTO survey_responses (session_id, build, tester, path, status, responses, user_agent)
        VALUES (${session}, ${build}, ${tester}, ${path}, ${status}, ${json}::jsonb, ${ua})
        ON CONFLICT (session_id) DO UPDATE
          SET build = EXCLUDED.build, tester = EXCLUDED.tester, path = EXCLUDED.path,
              status = EXCLUDED.status, responses = EXCLUDED.responses, updated_at = now()
        RETURNING id, status, updated_at`;
    } else {
      rows = await sql`
        INSERT INTO survey_responses (build, tester, path, status, responses, user_agent)
        VALUES (${build}, ${tester}, ${path}, ${status}, ${json}::jsonb, ${ua})
        RETURNING id, status, updated_at`;
    }
    return res.status(200).json({ id: rows[0].id, status: rows[0].status, at: rows[0].updated_at });
  } catch (e) {
    return res.status(500).json({ error: 'Database error: ' + (e.message || 'unknown') });
  }
}
