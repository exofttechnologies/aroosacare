// Serverless API handler for Aroosa "Can You Guess What's Coming?" campaign.
// Requires server-side environment variables (never expose in client code):
//   SUPABASE_URL
//   SUPABASE_SERVICE_ROLE_KEY
// Expected Supabase table: `campaign_guesses`
//   id uuid default gen_random_uuid() primary key,
//   participant_name text not null,
//   email text not null unique,
//   product_guess text not null,
//   submitted_at timestamptz not null default now()

declare const process: { env: Record<string, string | undefined> };

interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  let bodyObj: Record<string, unknown> = {};
  if (typeof req.body === 'string') {
    try {
      bodyObj = JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
  } else if (req.body && typeof req.body === 'object') {
    bodyObj = req.body as Record<string, unknown>;
  }

  const name = typeof bodyObj.name === 'string' ? bodyObj.name.trim() : '';
  const email = typeof bodyObj.email === 'string' ? bodyObj.email.trim().toLowerCase() : '';
  const guess = typeof bodyObj.guess === 'string' ? bodyObj.guess.trim() : '';

  if (!name || name.length < 2 || name.length > 120) {
    return res.status(400).json({ error: 'Please enter a valid participant name.' });
  }
  if (!email || !EMAIL_REGEX.test(email) || email.length > 180) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!guess || guess.length < 2 || guess.length > 200) {
    return res.status(400).json({ error: 'Please enter your product guess.' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    return res.status(503).json({
      error: 'Campaign database is not configured on this server yet.',
    });
  }

  const baseRest = `${supabaseUrl.replace(/\/+$/, '')}/rest/v1/campaign_guesses`;
  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };

  try {
    // 1. Check duplicate email
    const dupRes = await fetch(
      `${baseRest}?select=id&email=eq.${encodeURIComponent(email)}&limit=1`,
      { method: 'GET', headers }
    );

    if (!dupRes.ok) {
      return res.status(502).json({ error: 'Unable to verify campaign entry right now.' });
    }

    const existing = (await dupRes.json()) as Array<{ id: string }>;
    if (Array.isArray(existing) && existing.length > 0) {
      return res.status(409).json({
        error: 'This email address has already submitted a guess.',
      });
    }

    // 2. Insert validated submission with server timestamp
    const submittedAt = new Date().toISOString();
    const insertRes = await fetch(baseRest, {
      method: 'POST',
      headers: {
        ...headers,
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        participant_name: name,
        email,
        product_guess: guess,
        submitted_at: submittedAt,
      }),
    });

    if (insertRes.status === 409) {
      return res.status(409).json({
        error: 'This email address has already submitted a guess.',
      });
    }

    if (!insertRes.ok) {
      return res.status(502).json({ error: 'Could not save your guess. Please try again.' });
    }

    return res.status(201).json({
      ok: true,
      submittedAt,
    });
  } catch {
    return res.status(500).json({ error: 'Server error while saving your guess.' });
  }
}
