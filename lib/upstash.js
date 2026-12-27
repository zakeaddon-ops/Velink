export function getRedisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || "";
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || "";
  if (!url && !token) return null;
  if (!url || !token) {
    throw new Error("Environment variable Upstash Redis belum lengkap.");
  }

  const parsedUrl = new URL(url);
  if (parsedUrl.protocol !== "https:") {
    throw new Error("URL Upstash Redis harus menggunakan HTTPS.");
  }

  return { url: parsedUrl.origin, token };
}

export async function redisCommand(config, command) {
  const response = await fetch(config.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ command }),
    signal: AbortSignal.timeout(8000),
  });
  const data = await response.json();
  if (!response.ok || data.error) {
    throw new Error("Permintaan ke Upstash Redis gagal.");
  }
  return data.result;
}
