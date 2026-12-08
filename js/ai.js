export async function requestAiAnalysis({ text, lang, endpoint, fetchFn = fetch }) {
  if (!endpoint) return { ok: false, reason: 'unavailable' };
  try {
    const res = await fetchFn(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang }),
    });
    if (res.status === 429) return { ok: false, reason: 'limit' };
    if (res.status === 503) return { ok: false, reason: 'quota' };
    if (res.status === 400) return { ok: false, reason: 'too_short' };
    if (res.status === 413) return { ok: false, reason: 'too_long' };
    if (!res.ok) return { ok: false, reason: 'error' };
    const body = await res.json();
    return { ok: true, result: body.result, remaining: body.remaining };
  } catch {
    return { ok: false, reason: 'error' };
  }
}
