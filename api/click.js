// Credit: Velink dibuat oleh Khai (https://github.com/zakeaddon-ops).
import { getRedisConfig, redisCommand } from "../lib/upstash.js";
import { readProfile } from "../lib/profile-store.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  const id = String(body?.id || "");
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
    return res.status(400).json({ error: "ID link tidak valid." });
  }

  try {
    const config = getRedisConfig();
    if (!config) return res.status(503).json({ error: "Upstash Redis belum dikonfigurasi." });
    const { profile } = await readProfile();
    if (!profile.links.some(link => link.id === id)) {
      return res.status(404).json({ error: "Link tidak ditemukan." });
    }
    const result = await redisCommand(config, ["INCR", `velink:clicks:${id}`]);
    return res.status(200).json({ ok: true, clicks: Number(result) });
  } catch {
    return res.status(502).json({ error: "Klik link gagal dicatat di Upstash Redis." });
  }
}
