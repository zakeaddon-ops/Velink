// Credit: Velink dibuat oleh Khai (https://github.com/zakeaddon-ops).
import { clearAdminSessionCookie } from "../lib/admin-auth.js";

export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  res.setHeader("Set-Cookie", clearAdminSessionCookie());
  return res.status(200).json({ ok: true });
}
