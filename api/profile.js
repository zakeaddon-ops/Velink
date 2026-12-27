// Credit: Velink dibuat oleh Khai (https://github.com/zakeaddon-ops).
import { hasValidAdminSession } from "../lib/admin-auth.js";
import { readClickCounts, readProfile, saveProfile } from "../lib/profile-store.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    if (req.query?.stats === "1") {
      const adminPassword = process.env.ADMIN_PASSWORD || "";
      if (!hasValidAdminSession(req, adminPassword)) {
        return res.status(401).json({ error: "Sesi admin tidak valid. Silakan masuk kembali." });
      }
    }
    try {
      const result = await readProfile();
      if (req.query?.stats === "1") {
        result.clicks = await readClickCounts(result.profile.links.map(link => link.id));
      }
      return res.status(200).json(result);
    } catch {
      return res.status(502).json({ error: "Profil gagal dimuat dari Upstash Redis." });
    }
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const adminPassword = process.env.ADMIN_PASSWORD || "";
  if (!hasValidAdminSession(req, adminPassword)) {
    return res.status(401).json({ error: "Sesi admin tidak valid. Silakan masuk kembali." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Format data profil tidak valid." });
    }
  }
  try {
    const profile = await saveProfile(body);
    return res.status(200).json({ profile, storageAvailable: true });
  } catch (error) {
    const status = error.message.includes("Upstash") ? 503 : 400;
    return res.status(status).json({ error: error.message });
  }
}
