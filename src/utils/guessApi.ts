export interface GuessPayload {
  name: string;
  email: string;
  guess: string;
}

export type GuessSubmitResult =
  | { status: 'confirmed'; submittedAt?: string }
  | { status: 'duplicate'; message: string }
  | { status: 'unavailable'; message: string }
  | { status: 'error'; message: string };

export async function submitCampaignGuess(payload: GuessPayload): Promise<GuessSubmitResult> {
  const endpoint = import.meta.env.VITE_GUESS_API_URL || '/api/guess';

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    let data: { ok?: boolean; error?: string; submittedAt?: string } | null = null;
    try {
      data = (await res.json()) as { ok?: boolean; error?: string; submittedAt?: string };
    } catch {
      data = null;
    }

    if (res.status === 200 || res.status === 201) {
      if (data?.ok) {
        return { status: 'confirmed', submittedAt: data.submittedAt };
      }
      return {
        status: 'unavailable',
        message: 'Database confirmation was not received from the server.',
      };
    }

    if (res.status === 409) {
      return {
        status: 'duplicate',
        message: data?.error || 'This email address has already submitted a guess.',
      };
    }

    if (res.status === 404 || res.status === 405 || res.status === 503) {
      return {
        status: 'unavailable',
        message:
          data?.error ||
          'Campaign submission backend is not connected yet. Please connect your database API endpoint.',
      };
    }

    return {
      status: 'error',
      message: data?.error || 'Could not submit your guess. Please check your details and retry.',
    };
  } catch {
    return {
      status: 'unavailable',
      message:
        'Unable to reach the campaign backend server. Please connect your database API endpoint.',
    };
  }
}
