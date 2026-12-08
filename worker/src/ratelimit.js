export const DAILY_LIMIT = 5;

export async function checkAndCount(kv, ip, day) {
  const key = `rl:${ip}:${day}`;
  const used = Number(await kv.get(key)) || 0;
  if (used >= DAILY_LIMIT) return { allowed: false, remaining: 0 };
  await kv.put(key, String(used + 1), { expirationTtl: 172800 });
  return { allowed: true, remaining: DAILY_LIMIT - used - 1 };
}
